document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    document.addEventListener("DOMContentLoaded", function () {
        const navbar = document.querySelector(".navbar");
        const navToggle = document.querySelector(".nav-toggle");
        const navLinks = document.querySelector(".nav-links");
    
        // Sticky Navbar on Scroll
        window.addEventListener("scroll", function () {
            if (window.scrollY > 50) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        });
    
        // Mobile Navbar Toggle
        navToggle.addEventListener("click", function () {
            navLinks.classList.toggle("active");
        });
    });
    

    // Animate feature cards on scroll
    const featureCards = document.querySelectorAll('.feature-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.5 });

    featureCards.forEach(card => observer.observe(card));

    // Stats counter animation
    function animateStats() {
        const stats = document.querySelectorAll('.stat-item h3');
        stats.forEach(stat => {
            const target = parseInt(stat.innerText);
            let current = 0;
            const increment = target / 50;
            const timer = setInterval(() => {
                current += increment;
                stat.innerText = Math.round(current) + (stat.innerText.includes('%') ? '%' : '+');
                if (current >= target) {
                    stat.innerText = target + (stat.innerText.includes('%') ? '%' : '+');
                    clearInterval(timer);
                }
            }, 30);
        });
    }

    // Trigger stats animation
    const statsSection = document.querySelector('.stats');
    const statObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            animateStats();
            statObserver.unobserve(statsSection);
        }
    }, { threshold: 0.5 });

    statObserver.observe(statsSection);
});
document.addEventListener("DOMContentLoaded", function () {
    // Animate recipe cards on scroll
    const recipeCards = document.querySelectorAll('.recipe-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.5 });

    recipeCards.forEach(card => observer.observe(card));
});

document.addEventListener("DOMContentLoaded", function() {
    // Recipe Data organized by mood
    const recipes = {
        happy: [
            {
                id: "happy1",
                name: "Chocolate Raspberry Cake",
                description: "A delightful chocolate cake with fresh raspberries to celebrate your good mood.",
                image: "/api/placeholder/400/300",
                cookTime: "45 minutes",
                servings: "8",
                difficulty: "Medium",
                moodReason: "The combination of chocolate and berries triggers the release of endorphins, enhancing your already positive mood. Plus, the activity of baking itself can be a joyful creative outlet!",
                ingredients: [
                    "2 cups all-purpose flour",
                    "1 3/4 cups granulated sugar",
                    "3/4 cup unsweetened cocoa powder",
                    "1 1/2 tsp baking powder",
                    "1 1/2 tsp baking soda",
                    "1 tsp salt",
                    "2 large eggs",
                    "1 cup milk",
                    "1/2 cup vegetable oil",
                    "2 tsp vanilla extract",
                    "1 cup hot water",
                    "2 cups fresh raspberries",
                    "Chocolate ganache for frosting"
                ],
                instructions: [
                    "Preheat oven to 350°F (175°C) and grease two 9-inch round cake pans.",
                    "In a large bowl, whisk together flour, sugar, cocoa powder, baking powder, baking soda, and salt.",
                    "Add eggs, milk, oil, and vanilla extract; beat on medium speed for 2 minutes.",
                    "Stir in hot water (batter will be thin). Pour evenly into prepared pans.",
                    "Bake for 30-35 minutes until a toothpick inserted comes out clean.",
                    "Cool completely before frosting with chocolate ganache and decorating with fresh raspberries."
                ]
            },
            {
                id: "happy2",
                name: "Sunny Citrus Salad",
                description: "A bright, refreshing salad with citrus fruits that matches your sunny disposition.",
                image: "/api/placeholder/400/300",
                cookTime: "15 minutes",
                servings: "4",
                difficulty: "Easy",
                moodReason: "The vibrant colors and zesty flavors of this salad complement your positive mood. The vitamin C in citrus fruits can help maintain energy levels and keep you feeling upbeat!",
                ingredients: [
                    "2 oranges, peeled and segmented",
                    "1 grapefruit, peeled and segmented",
                    "2 blood oranges, peeled and segmented",
                    "1/4 cup thinly sliced red onion",
                    "3 cups mixed salad greens",
                    "1/4 cup toasted pistachios",
                    "2 tbsp olive oil",
                    "1 tbsp honey",
                    "1 tbsp lemon juice",
                    "Salt and pepper to taste",
                    "Fresh mint leaves for garnish"
                ],
                instructions: [
                    "Arrange the mixed greens on a serving platter.",
                    "Carefully arrange the citrus segments over the greens.",
                    "Scatter the red onion slices and pistachios on top.",
                    "In a small bowl, whisk together olive oil, honey, and lemon juice.",
                    "Drizzle the dressing over the salad, season with salt and pepper.",
                    "Garnish with fresh mint leaves and serve immediately."
                ]
            },
            {
                id: "happy3",
                name: "Celebration Smoothie Bowl",
                description: "A colorful smoothie bowl topped with fresh fruits and granola to celebrate your good day.",
                image: "/api/placeholder/400/300",
                cookTime: "10 minutes",
                servings: "2",
                difficulty: "Easy",
                moodReason: "The natural sugars in fruits provide a quick energy boost that complements your positive mood. The bright colors and fun toppings make this a joyful meal that celebrates your happiness!",
                ingredients: [
                    "2 frozen bananas",
                    "1 cup frozen mixed berries",
                    "1/2 cup Greek yogurt",
                    "1/4 cup milk of choice",
                    "1 tbsp honey",
                    "Toppings: sliced banana, berries, granola, coconut flakes, chia seeds"
                ],
                instructions: [
                    "Blend frozen bananas, berries, yogurt, milk, and honey until smooth.",
                    "Pour into bowls and smooth the surface.",
                    "Arrange toppings in colorful patterns across the surface.",
                    "Serve immediately and enjoy your mood-boosting treat!"
                ]
            }
        ],
        sad: [
            {
                id: "sad1",
                name: "Creamy Mac and Cheese",
                description: "The ultimate comfort food - rich, creamy macaroni and cheese to warm your soul.",
                image: "/api/placeholder/400/300",
                cookTime: "30 minutes",
                servings: "6",
                difficulty: "Easy",
                moodReason: "Carbohydrates can boost serotonin levels, which helps improve mood. The warmth and creaminess of this dish provides immediate comfort and the familiar flavors can evoke positive memories.",
                ingredients: [
                    "16 oz elbow macaroni",
                    "4 tbsp butter",
                    "4 tbsp all-purpose flour",
                    "3 cups milk, warmed",
                    "2 cups sharp cheddar cheese, shredded",
                    "1 cup Gruyère cheese, shredded",
                    "1/2 tsp mustard powder",
                    "1/4 tsp cayenne pepper (optional)",
                    "Salt and pepper to taste",
                    "1/2 cup breadcrumbs (optional for topping)"
                ],
                instructions: [
                    "Cook macaroni according to package directions until al dente. Drain and set aside.",
                    "In a large pot, melt butter over medium heat. Add flour and whisk continuously for 2 minutes.",
                    "Gradually add warm milk, whisking constantly until smooth and thickened.",
                    "Remove from heat and stir in cheeses, mustard powder, cayenne, salt, and pepper.",
                    "Add cooked macaroni and stir until well coated.",
                    "If desired, transfer to a baking dish, top with breadcrumbs, and broil for 3-4 minutes until golden."
                ]
            },
            {
                id: "sad2",
                name: "Chocolate Chip Cookies",
                description: "Classic chocolate chip cookies - warm, gooey, and ready in under 30 minutes.",
                image: "/api/placeholder/400/300",
                cookTime: "25 minutes",
                servings: "24 cookies",
                difficulty: "Easy",
                moodReason: "Chocolate contains compounds that stimulate endorphin production and boost serotonin levels. The familiar smell of baking cookies can trigger positive memories and provide emotional comfort.",
                ingredients: [
                    "2 1/4 cups all-purpose flour",
                    "1 tsp baking soda",
                    "1 tsp salt",
                    "1 cup (2 sticks) butter, softened",
                    "3/4 cup granulated sugar",
                    "3/4 cup packed brown sugar",
                    "1 tsp vanilla extract",
                    "2 large eggs",
                    "2 cups semi-sweet chocolate chips",
                    "1 cup chopped nuts (optional)"
                ],
                instructions: [
                    "Preheat oven to 375°F (190°C).",
                    "In a small bowl, mix flour, baking soda, and salt.",
                    "In a large bowl, beat butter, both sugars, and vanilla until creamy.",
                    "Add eggs one at a time, beating well after each.",
                    "Gradually beat in flour mixture, then stir in chocolate chips and nuts.",
                    "Drop rounded tablespoons of dough onto ungreased baking sheets.",
                    "Bake for 9-11 minutes until golden brown. Cool on wire racks."
                ]
            },
            {
                id: "sad3",
                name: "Quick Chicken Noodle Soup",
                description: "A hearty bowl of chicken noodle soup that's quick to make and soothes the soul.",
                image: "/api/placeholder/400/300",
                cookTime: "20 minutes",
                servings: "4",
                difficulty: "Easy",
                moodReason: "This warm, comforting soup contains protein that helps stabilize mood and provides a sense of nourishment. The familiar flavors can be emotionally soothing when you're feeling down.",
                ingredients: [
                    "2 tbsp olive oil",
                    "1 onion, diced",
                    "2 carrots, sliced",
                    "2 celery stalks, sliced",
                    "2 cloves garlic, minced",
                    "6 cups chicken broth",
                    "2 cups shredded rotisserie chicken",
                    "2 cups egg noodles",
                    "1 tsp dried thyme",
                    "Salt and pepper to taste",
                    "Fresh parsley, chopped (for garnish)"
                ],
                instructions: [
                    "Heat olive oil in a large pot over medium heat.",
                    "Add onion, carrots, and celery. Cook until softened, about 5 minutes.",
                    "Add garlic and cook for 30 seconds more.",
                    "Pour in chicken broth and bring to a boil.",
                    "Add noodles and cook until tender, about 6-8 minutes.",
                    "Stir in shredded chicken and thyme. Heat through.",
                    "Season with salt and pepper. Serve garnished with fresh parsley."
                ]
            }
        ]
    };

    // Function to create recipe cards
    function createRecipeCards() {
        // Get the container elements
        const happyContainer = document.querySelector('.recipe-cards.happy-mood');
        const sadContainer = document.querySelector('.recipe-cards.sad-mood');
        
        if (!happyContainer || !sadContainer) return;
        
        // Clear any existing content
        happyContainer.innerHTML = '';
        sadContainer.innerHTML = '';
        
        // Create happy mood recipe cards
        recipes.happy.forEach(recipe => {
            const card = document.createElement('div');
            card.classList.add('recipe-card', 'fade-in');
            card.innerHTML = `
                <img src="${recipe.image}" alt="${recipe.name}">
                <h3>${recipe.name}</h3>
                <p>${recipe.description}</p>
                <button class="recipe-btn" data-recipe-id="${recipe.id}" data-mood="happy">View Recipe</button>
            `;
            happyContainer.appendChild(card);
        });
        
        // Create sad mood recipe cards
        recipes.sad.forEach(recipe => {
            const card = document.createElement('div');
            card.classList.add('recipe-card', 'fade-in');
            card.innerHTML = `
                <img src="${recipe.image}" alt="${recipe.name}">
                <h3>${recipe.name}</h3>
                <p>${recipe.description}</p>
                <button class="recipe-btn" data-recipe-id="${recipe.id}" data-mood="sad">View Recipe</button>
            `;
            sadContainer.appendChild(card);
        });
        
        // Add event listeners to recipe buttons
        document.querySelectorAll('.recipe-btn').forEach(button => {
            button.addEventListener('click', showRecipeModal);
        });
    }
    
    // Function to show recipe modal
    function showRecipeModal(event) {
        const recipeId = event.target.getAttribute('data-recipe-id');
        const mood = event.target.getAttribute('data-mood');
        const recipe = recipes[mood].find(r => r.id === recipeId);
        
        if (!recipe) return;
        
        // Get modal elements
        const modal = document.getElementById('recipe-modal');
        const modalContent = document.getElementById('modal-content');
        
        // Create recipe details HTML
        modalContent.innerHTML = `
            <div class="recipe-details">
                <img src="${recipe.image}" alt="${recipe.name}" class="recipe-image">
                <h3>${recipe.name}</h3>
                
                <div class="recipe-info">
                    <div class="recipe-info-item">
                        <i class="fas fa-clock"></i> Cook Time: ${recipe.cookTime}
                    </div>
                    <div class="recipe-info-item">
                        <i class="fas fa-utensils"></i> Servings: ${recipe.servings}
                    </div>
                    <div class="recipe-info-item">
                        <i class="fas fa-chart-line"></i> Difficulty: ${recipe.difficulty}
                    </div>
                </div>
                
                <div class="recipe-mood">
                    <h4>Why It's Perfect For Your ${mood === 'happy' ? 'Happy' : 'Comfort'} Mood:</h4>
                    <p>${recipe.moodReason}</p>
                </div>
                
                <div class="recipe-ingredients">
                    <h4>Ingredients:</h4>
                    <ul>
                        ${recipe.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="recipe-instructions">
                    <h4>Instructions:</h4>
                    <ol>
                        ${recipe.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                    </ol>
                </div>
            </div>
        `;
        
        // Display the modal
        modal.style.display = 'block';
        
        // Add event listener to close modal
        const closeBtn = document.querySelector('.close-modal');
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Initialize the recipe cards when the DOM is loaded
    createRecipeCards();
    
    // Update mood titles with more appealing names
    const moodTitles = document.querySelectorAll('.mood-title');
    if (moodTitles.length >= 2) {
        moodTitles[0].innerHTML = 'Sunshine Recipes <i class="fas fa-smile"></i>';
        moodTitles[1].innerHTML = 'Comfort Food <i class="fas fa-heart"></i>';
    }
});

document.addEventListener("DOMContentLoaded", function () {
    // User Reviews Data
    const reviews = [
        {
            name: "Sarah Johnson",
            text: "Dinner Decider made my meal planning so much easier! I love the recipes and how I can choose based on my mood.",
            rating: 5
        },
        {
            name: "James Anderson",
            text: "I used to waste so many ingredients, but now I use what I have in my fridge. This app is amazing!",
            rating: 4
        },
        {
            name: "Emily Brown",
            text: "The mood-based suggestions are a game-changer! I can find the perfect meal depending on how I feel.",
            rating: 5
        },
        {
            name: "Michael Lee",
            text: "This app is a lifesaver! Quick recipes, easy meal planning, and I love the nutritional insights.",
            rating: 5
        }
    ];

    // Get the review section container
    const reviewContainer = document.querySelector(".review-cards");

    // Generate Review Cards Dynamically
    reviews.forEach((review, index) => {
        const reviewCard = document.createElement("div");
        reviewCard.classList.add("review-card");
        if (index === 0) reviewCard.classList.add("active"); // Show first review initially

        // Create stars based on rating
        let starsHTML = "";
        for (let i = 0; i < review.rating; i++) {
            starsHTML += "⭐";
        }

        reviewCard.innerHTML = `
            <h3>${review.name}</h3>
            <p>"${review.text}"</p>
            <div class="stars">${starsHTML}</div>
        `;

        reviewContainer.appendChild(reviewCard);
    });

    // Select All Review Cards
    const reviewCards = document.querySelectorAll(".review-card");
    let index = 0;
    let interval;

    function showReview(n) {
        reviewCards.forEach((card, i) => {
            card.style.display = "none"; // Hide all
        });
        reviewCards[n].style.display = "flex"; // Show only the selected
        reviewCards[n].classList.add("active");
    }

    function nextReview() {
        index = (index + 1) % reviews.length;
        showReview(index);
    }

    function prevReview() {
        index = (index - 1 + reviews.length) % reviews.length;
        showReview(index);
    }

    function startCarousel() {
        interval = setInterval(nextReview, 4000);
    }

    function stopCarousel() {
        clearInterval(interval);
    }

    // Show the first review
    showReview(index);
    startCarousel();

    // Pause on hover
    reviewContainer.addEventListener("mouseenter", stopCarousel);
    reviewContainer.addEventListener("mouseleave", startCarousel);

    // Add Navigation Buttons
    const prevBtn = document.createElement("button");
    prevBtn.classList.add("review-btn", "prev-btn");
    prevBtn.innerHTML = "&#10094;"; // Left Arrow
    prevBtn.addEventListener("click", prevReview);

    const nextBtn = document.createElement("button");
    nextBtn.classList.add("review-btn", "next-btn");
    nextBtn.innerHTML = "&#10095;"; // Right Arrow
    nextBtn.addEventListener("click", nextReview);

    document.querySelector(".user-reviews").appendChild(prevBtn);
    document.querySelector(".user-reviews").appendChild(nextBtn);
});

