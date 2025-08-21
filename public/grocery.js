document.addEventListener('DOMContentLoaded', function() {
    // ===== DOM ELEMENT SELECTORS =====
    // Form elements for adding new items
    const itemInput = document.getElementById('itemInput');
    const quantityInput = document.getElementById('quantityInput');
    const addItemBtn = document.getElementById('addItemBtn');
    const groceryList = document.getElementById('groceryList');
    
    // List management buttons
    const saveListBtn = document.getElementById('saveList');
    const printListBtn = document.getElementById('printList');
    const clearListBtn = document.getElementById('clearList');
    
    // Saved lists container in sidebar
    const savedListsContainer = document.getElementById('savedLists');
    
    // Save list modal elements
    const saveListModal = document.getElementById('saveListModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const listNameInput = document.getElementById('listNameInput');
    const confirmSaveBtn = document.getElementById('confirmSaveBtn');

    // ===== DATA MANAGEMENT =====
    // Load saved lists from localStorage or initialize empty object
    let savedLists = JSON.parse(localStorage.getItem('savedGroceryLists')) || {};
    
    // Initialize current shopping list structure
    let currentList = {
        name: '',
        items: []
    };

    // ===== CORE FUNCTIONS =====

    // Refreshes the grocery list display based on currentList.items
    // Clears and rebuilds the entire list DOM  
    function updateGroceryList() {
        groceryList.innerHTML = '';
        currentList.items.forEach(item => {
            addItemToDOM(item.name, item.quantity, item.checked);
        });
    }

    /**
     * Creates and adds a new item element to the grocery list DOM
     * 
     * @param {string} name - The name of the grocery item
     * @param {string|number} quantity - The quantity of the item
     * @param {boolean} isChecked - Whether the item is checked off
     */
    function addItemToDOM(name, quantity, isChecked) {
        const itemElement = document.createElement('li');
        itemElement.className = 'grocery-item';
        if (isChecked) {
            itemElement.classList.add('checked');
        }
        
        // Create item HTML with checkbox, label and remove button
        itemElement.innerHTML = `
            <input type="checkbox" id="${name.replace(/\s+/g, '-')}" ${isChecked ? 'checked' : ''}>
            <label for="${name.replace(/\s+/g, '-')}">${name} - ${quantity}</label>
            <button class="remove-btn" data-name="${name}">×</button>
        `;
        groceryList.appendChild(itemElement);

        // Set up checkbox state change handler
        const checkbox = itemElement.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', function() {
            const itemIndex = currentList.items.findIndex(item => item.name === name);
            if (itemIndex !== -1) {
                currentList.items[itemIndex].checked = this.checked;
                itemElement.classList.toggle('checked', this.checked);
            }
        });

        // Set up remove button handler
        itemElement.querySelector('.remove-btn').addEventListener('click', function() {
            const itemIndex = currentList.items.findIndex(item => item.name === name);
            if (itemIndex !== -1) {
                currentList.items.splice(itemIndex, 1);
            }
            itemElement.remove();
        });
    }

    //Refreshes the saved lists display in the sidebar
    //Creates list items with load and delete buttons
    function updateSavedListsDisplay() {
        savedListsContainer.innerHTML = '';
        
        Object.keys(savedLists).forEach(listName => {
            const listItem = document.createElement('li');
            listItem.className = 'saved-list-item';
            listItem.innerHTML = `
                <span class="list-name">${listName}</span>
                <div class="list-actions">
                    <button class="load-list-btn" data-name="${listName}">Load</button>
                    <button class="delete-list-btn" data-name="${listName}">Delete</button>
                </div>
            `;
            savedListsContainer.appendChild(listItem);
            
            // Add load functionality
            listItem.querySelector('.load-list-btn').addEventListener('click', function() {
                loadSavedList(this.getAttribute('data-name'));
            });
            
            // Add delete functionality
            listItem.querySelector('.delete-list-btn').addEventListener('click', function(e) {
                e.stopPropagation();
                const name = this.getAttribute('data-name');
                if (confirm(`Are you sure you want to delete the list "${name}"?`)) {
                    delete savedLists[name];
                    localStorage.setItem('savedGroceryLists', JSON.stringify(savedLists));
                    updateSavedListsDisplay();
                }
            });
        });
    }

    /**
     * Loads a saved shopping list into the current list
     * 
     * @param {string} name - The name of the list to load
     */
    function loadSavedList(name) {
        if (!savedLists[name]) return;
        
        // Confirm before replacing non-empty list
        if (currentList.items.length > 0) {
            if (!confirm('This will replace your current list. Continue?')) {
                return;
            }
        }
        
        // Load saved list data
        currentList.name = name;
        currentList.items = JSON.parse(JSON.stringify(savedLists[name]));
        updateGroceryList();
    }

    // ===== EVENT LISTENERS =====
    
    // Add item button click handler
    addItemBtn.addEventListener('click', () => {
        const itemName = itemInput.value.trim();
        const itemQuantity = quantityInput.value.trim() || '1'; // Default to 1 if empty
        
        if (itemName) {
            // Add to current list object
            currentList.items.push({
                name: itemName,
                quantity: itemQuantity,
                checked: false
            });
            
            // Add to DOM
            addItemToDOM(itemName, itemQuantity, false);
            
            // Clear inputs and refocus for next item
            itemInput.value = '';
            quantityInput.value = '';
            itemInput.focus();
        }
    });

    // Handle Enter key in inputs to add item
    [itemInput, quantityInput].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addItemBtn.click();
        });
    });

    // Save list button handler
    saveListBtn.addEventListener('click', () => {
        if (currentList.items.length === 0) {
            alert('Your list is empty! Add some items first.');
            return;
        }
        
        // Show save modal
        saveListModal.style.display = 'flex';
        listNameInput.focus();
    });

    // Close modal handlers
    closeModalBtn.addEventListener('click', () => {
        saveListModal.style.display = 'none';
    });
    
    // Close modal when clicking outside of it
    window.addEventListener('click', (e) => {
        if (e.target === saveListModal) {
            saveListModal.style.display = 'none';
        }
    });

    // Save list with name handler
    confirmSaveBtn.addEventListener('click', () => {
        const listName = listNameInput.value.trim();
        if (!listName) {
            alert('Please enter a name for your list');
            return;
        }
        
        // Save the current list to localStorage
        savedLists[listName] = JSON.parse(JSON.stringify(currentList.items));
        localStorage.setItem('savedGroceryLists', JSON.stringify(savedLists));
        
        // Update display and UI
        updateSavedListsDisplay();
        currentList.name = listName;
        saveListModal.style.display = 'none';
        listNameInput.value = '';
        alert(`List "${listName}" saved successfully!`);
    });

    // Print list button handler
    printListBtn.addEventListener('click', () => {
        if (currentList.items.length === 0) {
            alert('Your list is empty! Add some items first.');
            return;
        }
        window.print();
    });

    // Clear list button handler
    clearListBtn.addEventListener('click', () => {
        if (currentList.items.length === 0) {
            alert('Your list is already empty!');
            return;
        }
        
        if (confirm('Are you sure you want to clear the list?')) {
            currentList.items = [];
            currentList.name = '';
            groceryList.innerHTML = '';
        }
    });

    // Initialize saved lists display on page load
    updateSavedListsDisplay();
});