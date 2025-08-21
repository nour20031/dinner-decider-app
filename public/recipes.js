document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const applyFiltersBtn = document.getElementById('applyFilters');
    const recipesContainer = document.querySelector('.recipe-cards');
    
    // Get stored selections from localStorage
    const selectionsJSON = localStorage.getItem('dinnerDeciderSelections');
    let userIngredients = [];
    let userMood = null;
    let userPreferences = [];
    
    if (selectionsJSON) {
        const selections = JSON.parse(selectionsJSON);
        userIngredients = selections.ingredients || [];
        userMood = selections.mood;
        userPreferences = selections.preferences || [];
        
        // Apply stored dietary preferences to filters if they exist
        if (userPreferences.includes('vegetarian')) {
            document.getElementById('diet').value = 'vegetarian';
        } else if (userPreferences.includes('vegan')) {
            document.getElementById('diet').value = 'vegan';
        } else if (userPreferences.includes('glutenFree')) {
            document.getElementById('diet').value = 'gluten-free';
        }
    }
    
    // Function to Display Loading State
    function showLoading() {
        recipesContainer.innerHTML = `
            <div class="loading-recipes">
                <p>Finding your perfect recipes...</p>
                <div class="loading-spinner"></div>
            </div>
        `;
    }
    
    // Function to Display Error Message
    function showError(message) {
        recipesContainer.innerHTML = `
            <div class="error-message">
                <p>${message}</p>
                <a href="index.html" class="back-btn">Go Back to Ingredients</a>
            </div>
        `;
    }
    
    // Function to fetch recipes from TheMealDB API
    function fetchRecipesFromAPI(ingredients, filters) {
        showLoading();
        
        // Get promises for all ingredient searches
        const searchPromises = ingredients.map(ingredient => {
            return fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient.trim().toLowerCase())}`)
                .then(response => response.json())
                .then(data => {
                    if (data.meals) {
                        return {
                            ingredient: ingredient,
                            meals: data.meals
                        };
                    }
                    return {
                        ingredient: ingredient,
                        meals: []
                    };
                })
                .catch(error => {
                    console.error(`Error searching for ${ingredient}:`, error);
                    return {
                        ingredient: ingredient,
                        meals: []
                    };
                });
        });
        
        // Process all ingredient searches
        Promise.all(searchPromises)
            .then(results => {
                // Combine all meal results and count occurrences to find matches
                const mealMatches = {};
                
                results.forEach(result => {
                    if (result.meals && result.meals.length > 0) {
                        result.meals.forEach(meal => {
                            if (!mealMatches[meal.idMeal]) {
                                mealMatches[meal.idMeal] = {
                                    meal: meal,
                                    matchedIngredients: [result.ingredient],
                                    count: 1
                                };
                            } else {
                                mealMatches[meal.idMeal].matchedIngredients.push(result.ingredient);
                                mealMatches[meal.idMeal].count++;
                            }
                        });
                    }
                });
                
                // Convert to array and sort by number of matches (best first)
                const sortedMatches = Object.values(mealMatches).sort((a, b) => b.count - a.count);
                
                if (sortedMatches.length === 0) {
                    throw new Error("No recipes found with these ingredients");
                }
                
                // Get top 12 matches (or fewer if less available)
                const topMatches = sortedMatches.slice(0, 12);
                
                // Fetch full details for each meal
                return Promise.all(
                    topMatches.map(match => 
                        fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${match.meal.idMeal}`)
                            .then(response => response.json())
                            .then(data => {
                                if (data.meals && data.meals.length > 0) {
                                    return {
                                        mealDetails: data.meals[0],
                                        matchedIngredients: match.matchedIngredients,
                                        matchCount: match.count
                                    };
                                }
                                return null;
                            })
                    )
                );
            })
            .then(detailedMeals => {
                // Filter out any null results
                const validMeals = detailedMeals.filter(meal => meal !== null);
                
                if (validMeals.length === 0) {
                    throw new Error("Failed to fetch recipe details");
                }
                
                // Format the meals to match our display requirements
                const recipes = validMeals.map(item => {
                    const meal = item.mealDetails;
                    const matchedIngredients = item.matchedIngredients;
                    
                    // Extract all ingredients from the meal
                    const allIngredients = [];
                    for (let i = 1; i <= 20; i++) {
                        if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim() !== '') {
                            allIngredients.push({
                                name: meal[`strIngredient${i}`],
                                measure: meal[`strMeasure${i}`] || ''
                            });
                        }
                    }
                    
                    // Determine used and missed ingredients
                    const usedIngredients = allIngredients.filter(ing => 
                        matchedIngredients.some(matched => 
                            ing.name.toLowerCase().includes(matched.toLowerCase())
                        )
                    );
                    
                    const missedIngredients = allIngredients.filter(ing => 
                        !matchedIngredients.some(matched => 
                            ing.name.toLowerCase().includes(matched.toLowerCase())
                        )
                    );
                    
                    // Determine if the recipe matches dietary preferences
                    const meatIngredients = ['chicken', 'beef', 'pork', 'fish', 'meat', 'bacon', 'ham', 'turkey'];
                    const dairyIngredients = ['milk', 'cheese', 'cream', 'yogurt', 'butter'];
                    const glutenIngredients = ['flour', 'bread', 'pasta', 'wheat'];
                    
                    const isVegetarian = !allIngredients.some(ing => 
                        meatIngredients.some(meat => ing.name.toLowerCase().includes(meat))
                    );
                    
                    const isVegan = isVegetarian && !allIngredients.some(ing => 
                        dairyIngredients.some(dairy => ing.name.toLowerCase().includes(dairy))
                    );
                    
                    const isGlutenFree = !allIngredients.some(ing => 
                        glutenIngredients.some(gluten => ing.name.toLowerCase().includes(gluten))
                    );
                    
                    // Estimate cooking time based on number of steps
                    const steps = meal.strInstructions.split('.');
                    const validSteps = steps.filter(step => step.trim().length > 3);
                    const estimatedTime = Math.max(30, validSteps.length * 5);
                    
                    // Calculate match percentage
                    const matchPercentage = Math.min(100, Math.round((item.matchCount / ingredients.length) * 100));
                    
                    // Prepare recipe object
                    return {
                        id: meal.idMeal,
                        title: meal.strMeal,
                        image: meal.strMealThumb,
                        readyInMinutes: estimatedTime,
                        matchPercentage: matchPercentage,
                        usedIngredientCount: usedIngredients.length,
                        missedIngredientCount: missedIngredients.length,
                        usedIngredients: usedIngredients,
                        missedIngredients: missedIngredients,
                        instructions: meal.strInstructions,
                        analyzedInstructions: [{
                            steps: validSteps.map((step, index) => ({
                                number: index + 1,
                                step: step.trim()
                            })).filter(s => s.step.length > 0)
                        }],
                        sourceUrl: meal.strSource || `https://www.themealdb.com/meal/${meal.idMeal}`,
                        vegetarian: isVegetarian,
                        vegan: isVegan,
                        glutenFree: isGlutenFree,
                        area: meal.strArea || 'International',
                        category: meal.strCategory || 'Main Course'
                    };
                });
                
                // Apply filters
                let filteredRecipes = recipes.filter(recipe => {
                    // Apply cooking time filter
                    if (filters.maxTime && parseInt(filters.maxTime) > 0 && recipe.readyInMinutes > parseInt(filters.maxTime)) {
                        return false;
                    }
                    
                    // Apply diet filter
                    if (filters.diet && filters.diet !== 'none') {
                        if (filters.diet === 'vegetarian' && !recipe.vegetarian) return false;
                        if (filters.diet === 'vegan' && !recipe.vegan) return false;
                        if (filters.diet === 'gluten-free' && !recipe.glutenFree) return false;
                    }
                    
                    return true;
                });
                
                // Apply sorting
                if (filters.sort) {
                    filteredRecipes.sort((a, b) => {
                        switch(filters.sort) {
                            case 'popularity':
                                return b.matchPercentage - a.matchPercentage;
                            case 'time':
                                return a.readyInMinutes - b.readyInMinutes;
                            default:
                                return 0;
                        }
                    });
                }
                
                // Display recipes
                if (filteredRecipes.length > 0) {
                    displayRecipes(filteredRecipes);
                } else {
                    showError("No recipes found that match all your criteria. Try fewer restrictions.");
                }
            })
            .catch(error => {
                console.error('Error fetching recipes:', error);
                showError("We couldn't find recipes with your selected ingredients. Try using fewer or more common ingredients.");
            });
    }
    
    // Function to determine if a recipe matches user's mood
    function getMoodMatch(recipe, mood) {
        if (!mood) return false;
        
        switch(mood.toLowerCase()) {
            case 'energetic':
            case 'happy':
                // Light, quick recipes with vibrant colors
                return (recipe.readyInMinutes < 30) || 
                       (recipe.category && ['Breakfast', 'Salad', 'Seafood'].includes(recipe.category));
                
            case 'sad':
                // Comfort food - typically heavier, warmer dishes
                return (recipe.category && ['Dessert', 'Pasta', 'Beef'].includes(recipe.category)) || 
                       recipe.title.toLowerCase().includes('chocolate') ||
                       recipe.title.toLowerCase().includes('soup');
                
            case 'neutral': 
                // Balanced, nutrition-focused meals
                return (recipe.category && ['Vegetarian', 'Chicken', 'Seafood'].includes(recipe.category)) ||
                       recipe.vegetarian;
                
            default:
                return false;
        }
    }
    
    // Function to Display Recipes
    function displayRecipes(recipes) {
        recipesContainer.innerHTML = ""; // Clear existing recipes
        
        if (recipes.length === 0) {
            recipesContainer.innerHTML = "<p>No recipes found matching your criteria.</p>";
            return;
        }
        
        // Sort recipes to prioritize mood matches if a mood was selected
        if (userMood) {
            recipes.sort((a, b) => {
                const aMoodMatch = getMoodMatch(a, userMood);
                const bMoodMatch = getMoodMatch(b, userMood);
                
                if (aMoodMatch && !bMoodMatch) return -1;
                if (!aMoodMatch && bMoodMatch) return 1;
                return 0;
            });
        }
        
        recipes.forEach(recipe => {
            // Determine difficulty based on cooking time and steps
            let difficulty = "easy";
            if (recipe.readyInMinutes > 45 || 
                (recipe.analyzedInstructions[0] && recipe.analyzedInstructions[0].steps.length > 8)) {
                difficulty = "hard";
            } else if (recipe.readyInMinutes > 30 || 
                      (recipe.analyzedInstructions[0] && recipe.analyzedInstructions[0].steps.length > 5)) {
                difficulty = "medium";
            }
            
            // Check if this recipe matches the user's mood
            const isMoodMatch = userMood && getMoodMatch(recipe, userMood);
            
            // Create recipe card
            const recipeCard = document.createElement('div');
            recipeCard.classList.add('recipe-card');
            
            // Add mood match class if applicable
            if (isMoodMatch) {
                recipeCard.classList.add('mood-match');
            }

            // Build HTML for recipe card
            recipeCard.innerHTML = `
                <div class="recipe-image">
                    <img src="${recipe.image || 'images/default-recipe.jpg'}" alt="${recipe.title}">
                    <div class="match-percentage">${recipe.matchPercentage}% match</div>
                    ${isMoodMatch ? `<div class="mood-badge">Perfect for your ${userMood} mood!</div>` : ''}
                </div>
                <div class="recipe-details">
                    <h3>${recipe.title}</h3>
                    <div class="recipe-meta">
                        <span>Cook Time: ${recipe.readyInMinutes || 'N/A'} mins</span>
                        <span>Difficulty: ${difficulty}</span>
                        <span>Cuisine: ${recipe.area || 'Various'}</span>
                    </div>
                    
                    <div class="ingredients-summary">
                        <div class="have-ingredients">
                            <h4>Ingredients You Have (${recipe.usedIngredients.length}):</h4>
                            <ul>
                                ${recipe.usedIngredients.slice(0, 3).map(ing => `<li>${ing.name}</li>`).join('')}
                                ${recipe.usedIngredients.length > 3 ? `<li>+ ${recipe.usedIngredients.length - 3} more</li>` : ''}
                            </ul>
                        </div>
                        <div class="need-ingredients">
                            <h4>Ingredients You Need (${recipe.missedIngredients.length}):</h4>
                            <ul>
                                ${recipe.missedIngredients.slice(0, 3).map(ing => `<li>${ing.name}</li>`).join('')}
                                ${recipe.missedIngredients.length > 3 ? `<li>+ ${recipe.missedIngredients.length - 3} more</li>` : ''}
                            </ul>
                        </div>
                    </div>
                    
                    <button class="view-recipe" data-id="${recipe.id}">View Recipe</button>
                </div>
            `;
            
            recipesContainer.appendChild(recipeCard);
        });
        
        // Add event listeners for view recipe buttons
        document.querySelectorAll('.view-recipe').forEach(btn => {
            btn.addEventListener('click', function() {
                const recipeId = this.getAttribute('data-id');
                viewRecipeDetails(recipeId);
            });
        });
    }
    
    // Function to view detailed recipe
    function viewRecipeDetails(recipeId) {
        // Fetch detailed recipe information from TheMealDB
        fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recipeId}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`API request failed with status ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (!data.meals || data.meals.length === 0) {
                    throw new Error('Recipe not found');
                }
                
                const recipeData = data.meals[0];
                
                // Get all ingredients and measurements
                const ingredients = [];
                for (let i = 1; i <= 20; i++) {
                    if (recipeData[`strIngredient${i}`] && recipeData[`strIngredient${i}`].trim() !== '') {
                        ingredients.push({
                            name: recipeData[`strIngredient${i}`],
                            measure: recipeData[`strMeasure${i}`] || 'To taste'
                        });
                    }
                }
                
                // Parse instructions into steps
                const instructions = recipeData.strInstructions.split('.')
                    .map(step => step.trim())
                    .filter(step => step.length > 0)
                    .map((step, index) => ({ number: index + 1, step: step + (step.endsWith('.') ? '' : '.') }));
                
                // Create modal for recipe details
                const modal = document.createElement('div');
                modal.classList.add('recipe-modal');
                
                // Build HTML for recipe details
                modal.innerHTML = `
                    <div class="recipe-modal-content">
                        <span class="close-modal">&times;</span>
                        <h2>${recipeData.strMeal}</h2>
                        <img src="${recipeData.strMealThumb}" alt="${recipeData.strMeal}" class="recipe-detail-image">
                        
                        <div class="recipe-quick-info">
                            <span>Category: ${recipeData.strCategory}</span>
                            <span>Cuisine: ${recipeData.strArea}</span>
                            <span>Tags: ${recipeData.strTags || 'None'}</span>
                        </div>
                        
                        <h3>Ingredients</h3>
                        <ul class="ingredients-list">
                            ${ingredients.map(ing => 
                                `<li>${ing.measure} ${ing.name}</li>`
                            ).join('')}
                        </ul>
                        
                        <h3>Instructions</h3>
                        <ol class="instructions-list">
                            ${instructions.map(step => 
                                `<li>${step.step}</li>`
                            ).join('')}
                        </ol>
                        
                        <div class="recipe-footer">
                            ${recipeData.strYoutube ? 
                                `<a href="${recipeData.strYoutube}" target="_blank" class="video-link">Watch Video Tutorial</a>` : ''}
                            ${recipeData.strSource ? 
                                `<a href="${recipeData.strSource}" target="_blank" class="source-link">View Original Recipe</a>` : ''}
                        </div>
                    </div>
                `;
                
                // Add modal to page
                document.body.appendChild(modal);
                
                // Show modal with delay for animation
                setTimeout(() => {
                    modal.classList.add('show');
                }, 10);
                
                // Close button functionality
                modal.querySelector('.close-modal').addEventListener('click', () => {
                    modal.classList.remove('show');
                    setTimeout(() => {
                        modal.remove();
                    }, 300);
                });
                
                // Click outside to close
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.classList.remove('show');
                        setTimeout(() => {
                            modal.remove();
                        }, 300);
                    }
                });
            })
            .catch(error => {
                console.error('Error fetching recipe details:', error);
                alert('Sorry, we could not load the recipe details. Please try again later.');
            });
    }
    
    // Initialize - Apply filters on page load
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', function() {
            const cookingTime = document.getElementById('cookingTime').value;
            const diet = document.getElementById('diet').value;
            const sortBy = document.getElementById('sort').value;
            
            // Convert UI sort to API parameter
            let sortParam;
            switch(sortBy) {
                case 'popularity':
                    sortParam = 'popularity';
                    break;
                case 'rating':
                    sortParam = 'popularity'; // TheMealDB doesn't have ratings, fallback to popularity
                    break;
                case 'newest':
                    sortParam = 'time';
                    break;
                default:
                    sortParam = 'popularity';
            }
            
            const filters = {
                maxTime: cookingTime,
                diet: diet,
                sort: sortParam
            };
            
            // If we have ingredients, fetch from API
            if (userIngredients && userIngredients.length > 0) {
                fetchRecipesFromAPI(userIngredients, filters);
            } else {
                // If no ingredients, show message
                showError("No ingredients selected. Please go back to select ingredients first.");
            }
        });
        
        // Trigger click event to load recipes on page load if ingredients exist
        if (userIngredients && userIngredients.length > 0) {
            applyFiltersBtn.click();
        }
    }
});