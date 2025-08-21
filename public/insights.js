document.addEventListener('DOMContentLoaded', function() {
    // Initialize smooth scrolling for anchor links
    initSmoothScroll();
    // Initialize interaction effects for testimonial cards
    initTestimonialEffects();
});

//Initialize smooth scrolling for anchor links within the page
function initSmoothScroll() {
    // Smooth scroll for "Explore Now" button and other internal links
    const internalLinks = document.querySelectorAll('a[href^="#"]');
    
    internalLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // Offset for header
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Handle "Read More" links - currently shows alert, will implement actual functionality later
    const readMoreLinks = document.querySelectorAll('.read-more');
    
    readMoreLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            // This is a placeholder and will be implemented with actual functionality later
            alert('This feature will be implemented in a future update.');
        });
    });
}

//Initialize interactive effects for testimonial cards
function initTestimonialEffects() {
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    
    testimonialCards.forEach(card => {
        // Enhanced shadow effect on hover
        card.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0px 8px 20px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.boxShadow = '0px 4px 15px rgba(0, 0, 0, 0.1)';
        });
    });
}