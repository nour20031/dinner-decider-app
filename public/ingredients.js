document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const searchInput = document.getElementById('ingredientSearch');
    const addButton = document.getElementById('addIngredient');
    const ingredientsList = document.getElementById('ingredientsList');
    const categoryCards = document.querySelectorAll('.category-card');
    const suggestionsBox = document.getElementById('suggestions');
    const popupAlert = document.getElementById('popup-alert');
    const popupMessage = document.getElementById('popup-message');
    const moodCards = document.querySelectorAll('.mood-card');
    const dietaryPreferences = document.querySelectorAll('.preference-toggles input');
    const findRecipesBtn = document.getElementById('findRecipes');

    let selectedIngredients = [];
    let selectedMood = null;
    let selectedPreferences = [];

    // Sample Ingredients Database
    const ingredientsDatabase = {
        vegetables: ["Carrot", "Broccoli", "Spinach", "Tomato", "Onion"],
        proteins: ["Chicken", "Beef", "Tofu", "Eggs", "Lentils"],
        dairy: ["Milk", "Cheese", "Yogurt", "Butter"],
        grains: ["Rice", "Quinoa", "Pasta", "Oats"],
        herbs: ["Basil", "Parsley", "Rosemary", "Thyme"],
        fruits: ["Apple", "Banana", "Strawberry", "pineapple"]
    };

    // Function to Show Popup Alert
    function showPopup(message) {
        popupMessage.textContent = message;
        popupAlert.classList.add("show");

        // Hide the popup after 2 seconds
        setTimeout(() => {
            popupAlert.classList.remove("show");
        }, 2000);
    }

    // Auto-Suggest Ingredients While Typing
    searchInput.addEventListener("input", function () {
        const query = searchInput.value.toLowerCase();
        suggestionsBox.innerHTML = "";

        if (query.length > 0) {
            let matches = [];
            Object.values(ingredientsDatabase).forEach(category => {
                matches = matches.concat(category.filter(item => item.toLowerCase().includes(query)));
            });

            matches.forEach(match => {
                const suggestion = document.createElement("div");
                suggestion.textContent = match;
                suggestion.addEventListener("click", () => {
                    addIngredientToList(match);
                    searchInput.value = "";
                    suggestionsBox.style.display = "none";
                });
                suggestionsBox.appendChild(suggestion);
            });

            suggestionsBox.style.display = matches.length > 0 ? "block" : "none";
        } else {
            suggestionsBox.style.display = "none";
        }
    });

    // Add ingredient from search box
    addButton.addEventListener('click', () => {
        const ingredient = searchInput.value.trim();
        if (ingredient) {
            addIngredientToList(ingredient);
            searchInput.value = "";
            suggestionsBox.style.display = "none";
        }
    });

    // Also allow Enter key to add ingredient
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const ingredient = searchInput.value.trim();
            if (ingredient) {
                addIngredientToList(ingredient);
                searchInput.value = "";
                suggestionsBox.style.display = "none";
            }
        }
    });

    // Function to Add Ingredient to the List with Animation
    function addIngredientToList(ingredient) {
        if (selectedIngredients.includes(ingredient)) {
            showPopup(`"${ingredient}" is already added!`);
            return;
        }

        selectedIngredients.push(ingredient);

        const ingredientElement = document.createElement('div');
        ingredientElement.className = 'ingredient-item';
        ingredientElement.innerHTML = `
            <span>${ingredient}</span>
            <button class="remove-btn" data-ingredient="${ingredient}">×</button>
        `;

        ingredientsList.appendChild(ingredientElement);

        // Remove ingredient with fade-out effect
        ingredientElement.querySelector('.remove-btn').addEventListener('click', function () {
            const ingredientToRemove = this.getAttribute('data-ingredient');
            selectedIngredients = selectedIngredients.filter(ing => ing !== ingredient);

            // Apply fade-out effect before removal
            ingredientElement.classList.add('removing');
            setTimeout(() => {
                ingredientElement.remove();
            }, 300);
            
            showPopup(`"${ingredient}" removed!`);
        });
    }

    // Function to Show Ingredients List for a Category
    function showCategoryIngredients(categoryCard, categoryName) {
        const ingredientsContainer = categoryCard.querySelector('.category-ingredients');
    
        // Close all other open dropdowns immediately
        document.querySelectorAll('.category-card').forEach(card => {
            if (card !== categoryCard) {
                card.classList.remove('show');
                card.querySelector('.category-ingredients').innerHTML = '';
            }
        });
    
        // Toggle dropdown visibility
        if (categoryCard.classList.contains('show')) {
            categoryCard.classList.remove('show');
            ingredientsContainer.innerHTML = '';
            return;
        }
    
        categoryCard.classList.add('show');
    
        // Get ingredient list for selected category
        const ingredients = ingredientsDatabase[categoryName];
    
        // Populate the dropdown
        ingredientsContainer.innerHTML = '';
        ingredients.forEach(ingredient => {
            const ingredientDiv = document.createElement('div');
            ingredientDiv.textContent = ingredient;
            ingredientDiv.addEventListener('click', () => addIngredientToList(ingredient));
            ingredientsContainer.appendChild(ingredientDiv);
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener("click", function (event) {
        const categoryCards = document.querySelectorAll('.category-card');
    
        categoryCards.forEach(card => {
            if (!card.contains(event.target)) {
                card.classList.remove('show');
                card.querySelector('.category-ingredients').innerHTML = '';
            }
        });
    });

    // Add click event to each category card
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const categoryName = card.getAttribute('data-category');
            showCategoryIngredients(card, categoryName);
        });
    });

    // Hide suggestions box when clicking outside
    document.addEventListener("click", function (event) {
        if (!searchInput.contains(event.target) && !suggestionsBox.contains(event.target)) {
            suggestionsBox.style.display = "none";
        }
    });

    // Handle Mood Selection
    moodCards.forEach(card => {
        card.addEventListener('click', () => {
            moodCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedMood = card.getAttribute('data-mood');
            showPopup(`You're feeling ${selectedMood}! We'll consider this in your recommendations.`);
        });
    });

    // Handle Dietary Preferences Selection
    dietaryPreferences.forEach(pref => {
        pref.addEventListener('change', () => {
            selectedPreferences = [];
            dietaryPreferences.forEach(input => {
                if (input.checked) {
                    selectedPreferences.push(input.id);
                }
            });
        });
    });

    // Find Recipes Button with loading effect
    findRecipesBtn.addEventListener('click', function () {
        // Validate that at least one ingredient is selected
        if (selectedIngredients.length === 0) {
            showPopup('Please select at least one ingredient');
            return;
        }

        const button = this;
        
        // Add a loading effect
        button.innerHTML = "Finding Recipes...";
        button.style.background = "#368c3f";
        button.style.pointerEvents = "none";

        // Store selections in localStorage for the recipes page
        const selections = {
            ingredients: selectedIngredients,
            mood: selectedMood,
            preferences: selectedPreferences
        };
        
        localStorage.setItem('dinnerDeciderSelections', JSON.stringify(selections));

        // Simulate loading delay then redirect
        setTimeout(() => {
            button.innerHTML = "Find Perfect Recipe";
            button.style.background = "var(--primary-color)";
            button.style.pointerEvents = "auto";

            // Redirect to recipes page
            window.location.href = "recipes.html";
        }, 1500);
    });
});