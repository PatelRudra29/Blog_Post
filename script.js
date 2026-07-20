// Global State
let appState = {
    isLoggedIn: false,
    currentUser: null,
    authMode: 'login',
    currentSection: 'home',
    posts: [],
    filteredPosts: [],
    categories: [],
    selectedPost: null,
    likedPosts: []
};

// Sample Data
const samplePosts = [
    {
        id: 1,
        title: 'Conquering the Himalayas: A Journey of Self-Discovery',
        excerpt: 'An incredible tale of perseverance, breathtaking views, and life-changing moments high above the clouds...',
        content: 'The journey to the Himalayas began as a simple desire to escape the mundane routine of city life, but it transformed into something far more profound. As I stood at the base camp, looking up at the towering peaks shrouded in mist, I realized this was not just a physical challenge, but a spiritual awakening waiting to happen.\n\nDay after day, step by step, the mountain taught me lessons about resilience, patience, and the strength that lies dormant within us all. The thin air forced me to slow down, to breathe deeply, and to appreciate each moment.',
        author: 'Sarah Johnson',
        date: '2 days ago',
        tags: ['Travel', 'Adventure'],
        category: 'Travel',
        icon: 'fas fa-mountain',
        gradient: 'linear-gradient(45deg, #8A2BE2, #FF1493)',
        views: 1247,
        likes: 89,
        comments: [
            {author: 'Mike Chen', text: 'Incredible story! This inspired me to book my own mountain adventure.', date: '1 day ago'}
        ]
    },
    {
        id: 2,
        title: 'Building Modern Web Apps: A Developer\'s Guide',
        excerpt: 'Exploring the latest trends and best practices in web development, from responsive design to performance optimization...',
        content: 'The landscape of web development has evolved dramatically over the past few years. Modern web applications demand not just functionality, but exceptional user experiences that work seamlessly across all devices and platforms.\n\nStarting with responsive design, we must think mobile-first. Progressive Web Apps (PWAs) have revolutionized how we approach web development.',
        author: 'Alex Chen',
        date: '4 days ago',
        tags: ['Technology', 'Programming'],
        category: 'Technology',
        icon: 'fas fa-code',
        gradient: 'linear-gradient(45deg, #FF1493, #764ba2)',
        views: 892,
        likes: 156,
        comments: []
    },
    {
        id: 3,
        title: 'Finding Balance in a Digital World',
        excerpt: 'Tips and insights on maintaining mental health and personal relationships in our increasingly connected society...',
        content: 'In an era where notifications compete for our attention and social media promises connection while often delivering isolation, finding balance has become more crucial than ever. The digital world offers incredible opportunities for learning, creating, and connecting, but it also presents unique challenges to our mental well-being.',
        author: 'Maya Patel',
        date: '1 week ago',
        tags: ['Lifestyle', 'Wellness'],
        category: 'Lifestyle',
        icon: 'fas fa-heart',
        gradient: 'linear-gradient(45deg, #667eea, #764ba2)',
        views: 2156,
        likes: 234,
        comments: []
    }
];

const sampleCategories = [
    {name: 'Travel', icon: 'fas fa-plane', description: 'Discover amazing destinations and travel stories', count: 245},
    {name: 'Technology', icon: 'fas fa-laptop-code', description: 'Latest tech trends and programming insights', count: 189},
    {name: 'Food', icon: 'fas fa-utensils', description: 'Delicious recipes and culinary adventures', count: 156},
    {name: 'Fitness', icon: 'fas fa-dumbbell', description: 'Health tips and workout routines', count: 134},
    {name: 'Lifestyle', icon: 'fas fa-heart', description: 'Life tips and personal experiences', count: 298},
    {name: 'Business', icon: 'fas fa-briefcase', description: 'Entrepreneurship and business insights', count: 87}
];

// Initialize App
function initApp() {
    appState.posts = [...samplePosts];
    appState.filteredPosts = [...samplePosts];
    appState.categories = [...sampleCategories];

    // Check if user is already logged in
    fetch('check_session.php')
    .then(response => response.json())
    .then(data => {
        if (data.success && data.isLoggedIn) {
            appState.isLoggedIn = true;
            appState.currentUser = {
                ...data.user,
                posts: 0,
                likes: 0
            };
            updateUI();
        }
    })
    .catch(error => {
        console.error('Error checking session:', error);
    });

    renderPosts();
    renderCategoriesPreview();
    populatePostCategories();
}

// Navigation
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
        appState.currentSection = sectionId;
        
        // Load section-specific content
        if (sectionId === 'categories') {
            renderAllCategories();
        }
    }
}

// Authentication
function toggleAuthMode() {
    appState.authMode = appState.authMode === 'login' ? 'register' : 'login';
    updateAuthModal();
}

function updateAuthModal() {
    const isLogin = appState.authMode === 'login';
    
    document.getElementById('authTitle').textContent = isLogin ? 'Welcome Back!' : 'Join BlogPost';
    document.getElementById('nameGroup').style.display = isLogin ? 'none' : 'block';
    document.getElementById('confirmGroup').style.display = isLogin ? 'none' : 'block';
    document.getElementById('authSubmit').textContent = isLogin ? 'Login' : 'Create Account';
    document.getElementById('authSwitchText').textContent = isLogin ? "Don't have an account?" : 'Already have an account?';
    document.getElementById('authSwitchLink').textContent = isLogin ? 'Sign up' : 'Login';
    
    // Update required fields
    document.getElementById('authName').required = !isLogin;
    document.getElementById('authConfirmPassword').required = !isLogin;
}

function handleAuth(event) {
    event.preventDefault();

    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;

    if (appState.authMode === 'register') {
        const name = document.getElementById('authName').value;
        const confirmPassword = document.getElementById('authConfirmPassword').value;

        if (password !== confirmPassword) {
            showToast('Passwords do not match!', 'error');
            return;
        }

        // Register user
        fetch('register.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                appState.currentUser = {
                    ...data.user,
                    posts: 0,
                    likes: 0
                };
                appState.isLoggedIn = true;
                updateUI();
                closeModal('loginModal');
                clearForm('loginModal');
                showToast(data.message, 'success');
            } else {
                showToast(data.message, 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showToast('Registration failed. Please try again.', 'error');
        });
    } else {
        // Login user
        fetch('login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                appState.currentUser = {
                    ...data.user,
                    posts: 0,
                    likes: 0
                };
                appState.isLoggedIn = true;
                updateUI();
                closeModal('loginModal');
                clearForm('loginModal');
                showToast(data.message, 'success');
            } else {
                showToast(data.message, 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showToast('Login failed. Please try again.', 'error');
        });
    }
}

function logout() {
    fetch('logout.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            appState.isLoggedIn = false;
            appState.currentUser = null;
            updateUI();
            closeSidebar();
            showToast(data.message, 'success');
        } else {
            showToast('Logout failed', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showToast('Logout failed. Please try again.', 'error');
    });
}

function updateUI() {
    const loginSection = document.getElementById('loginSection');
    const userSection = document.getElementById('userSection');
    
    if (appState.isLoggedIn && appState.currentUser) {
        loginSection.classList.add('hidden');
        userSection.classList.remove('hidden');
        document.getElementById('userName').textContent = appState.currentUser.name;
        document.getElementById('userPostsCount').textContent = appState.currentUser.posts || 0;
        document.getElementById('userLikesCount').textContent = appState.currentUser.likes || 0;
    } else {
        loginSection.classList.remove('hidden');
        userSection.classList.add('hidden');
    }
}

// Modal Management
function openModal(modalId) {
    if (modalId === 'login') {
        updateAuthModal();
        document.getElementById('loginModal').style.display = 'block';
    } else if (modalId === 'createPost') {
        if (!appState.isLoggedIn) {
            openModal('login');
            return;
        }
        document.getElementById('createPostModal').style.display = 'block';
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    clearForm(modalId);
}

function clearForm(modalId) {
    const modal = document.getElementById(modalId);
    const inputs = modal.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        if (input.type !== 'submit' && input.type !== 'button') {
            input.value = '';
        }
    });
}

// Posts
function renderPosts() {
    const grid = document.getElementById('postsGrid');
    grid.innerHTML = '';
    
    appState.filteredPosts.forEach(post => {
        const postCard = createPostCard(post);
        grid.appendChild(postCard);
    });
}

function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    card.setAttribute('data-post-id', post.id);
    card.onclick = () => openPostDetail(post);
    
    const tagsHTML = post.tags.map(tag => 
        `<span class="tag ${tag.toLowerCase()}">${tag}</span>`
    ).join('');
    
    card.innerHTML = `
        <div class="post-image" style="background: ${post.gradient}">
            <i class="${post.icon}"></i>
        </div>
        <div class="post-content">
            <div class="post-tags">${tagsHTML}</div>
            <h3 class="post-title">${post.title}</h3>
            <p class="post-excerpt">${post.excerpt}</p>
            <div class="post-stats">
                <div class="stat">
                    <i class="fas fa-eye"></i>
                    <span>${post.views}</span>
                </div>
                <div class="stat" onclick="likePost(${post.id}); event.stopPropagation();">
                    <i class="fas fa-heart ${appState.likedPosts.includes(post.id) ? 'liked' : ''}"></i>
                    <span>${post.likes}</span>
                </div>
                <div class="stat">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments.length}</span>
                </div>
            </div>
            <div class="post-author">
                <div class="author-info">
                    <div class="author-avatar" style="background: ${post.gradient}"></div>
                    <span>${post.author}</span>
                </div>
                <span>${post.date}</span>
            </div>
        </div>
    `;
    
    return card;
}

function openPostDetail(post) {
    appState.selectedPost = post;
    post.views++;
    
    const tagsHTML = post.tags.map(tag => 
        `<span class="tag ${tag.toLowerCase()}">${tag}</span>`
    ).join('');
    
    const commentsHTML = post.comments.map(comment => `
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 3px solid #8A2BE2;">
            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <div style="width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(45deg, #8A2BE2, #FF1493); margin-right: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                    ${comment.author.charAt(0)}
                </div>
                <div>
                    <div style="font-weight: 600; color: #333;">${comment.author}</div>
                    <div style="font-size: 12px; color: #666;">${comment.date}</div>
                </div>
            </div>
            <p style="margin: 0; color: #333;">${comment.text}</p>
        </div>
    `).join('');
    
    document.getElementById('postDetail').innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="margin-bottom: 15px;">${tagsHTML}</div>
            <h1 style="font-size: 28px; margin-bottom: 20px; color: #333;">${post.title}</h1>
            <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: ${post.gradient}; margin-right: 10px;"></div>
                    <div>
                        <div style="font-weight: 600; color: #333;">${post.author}</div>
                        <div style="font-size: 12px; color: #666;">${post.date}</div>
                    </div>
                </div>
            </div>
            <div class="post-stats" style="justify-content: center;">
                <div class="stat">
                    <i class="fas fa-eye"></i>
                    <span>${post.views}</span>
                </div>
                <div class="stat" onclick="likePost(${post.id}); event.stopPropagation();" style="cursor: pointer;">
                    <i class="fas fa-heart ${appState.likedPosts.includes(post.id) ? 'liked' : ''}"></i>
                    <span>${post.likes}</span>
                </div>
                <div class="stat">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments.length}</span>
                </div>
            </div>
        </div>
        <div style="line-height: 1.8; color: #333; font-size: 16px; margin-bottom: 40px; white-space: pre-wrap;">${post.content}</div>
        
        <div style="border-top: 1px solid #eee; padding-top: 30px;">
            <h3 style="margin-bottom: 20px; color: #333;">Comments (${post.comments.length})</h3>
            ${commentsHTML}
            ${post.comments.length === 0 ? '<div style="text-align: center; color: #666; padding: 20px;">No comments yet. Be the first to comment!</div>' : ''}
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                <h4 style="margin-bottom: 15px; color: #333;">Add a Comment</h4>
                <form onsubmit="addComment(event, ${post.id})" style="display: flex; flex-direction: column; gap: 10px;">
                    <textarea 
                        id="commentText" 
                        placeholder="Write your comment here..." 
                        required
                        style="width: 100%; min-height: 100px; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: inherit; font-size: 14px; resize: vertical;"
                    ></textarea>
                    <button type="submit" class="btn btn-primary" style="align-self: flex-end;">
                        <i class="fas fa-paper-plane" style="margin-right: 8px;"></i>Post Comment
                    </button>
                </form>
            </div>
        </div>
    `;
    
    document.getElementById('postModal').style.display = 'block';
    renderPosts(); // Update view count
}

function createPost(event) {
    event.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const category = document.getElementById('postCategory').value;
    const tags = document.getElementById('postTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
    const content = document.getElementById('postContent').value;
    
    const newPost = {
        id: Date.now(),
        title: title,
        excerpt: content.substring(0, 100) + '...',
        content: content,
        author: appState.currentUser.name,
        date: 'Just now',
        tags: tags,
        category: category,
        icon: 'fas fa-file-text',
        gradient: 'linear-gradient(45deg, #8A2BE2, #FF1493)',
        views: 0,
        likes: 0,
        comments: []
    };
    
    appState.posts.unshift(newPost);
    appState.filteredPosts = [...appState.posts];
    appState.currentUser.posts++;
    
    renderPosts();
    updateUI();
    closeModal('createPostModal');
    showToast('Post published successfully!', 'success');
}

function saveDraft() {
    showToast('Draft saved successfully!', 'success');
    closeModal('createPostModal');
}

function likePost(postId) {
    if (!appState.isLoggedIn) {
        showToast('Please login to like posts!', 'error');
        openModal('login');
        return;
    }

    const post = appState.posts.find(p => p.id === postId);
    if (!post) return;

    const isLiked = appState.likedPosts.includes(postId);
    if (isLiked) {
        // Unlike
        appState.likedPosts = appState.likedPosts.filter(id => id !== postId);
        post.likes--;
        if (appState.currentUser) {
            appState.currentUser.likes--;
        }
    } else {
        // Like
        appState.likedPosts.push(postId);
        post.likes++;
        if (appState.currentUser) {
            appState.currentUser.likes++;
        }
    }

    updateUI();
    renderPosts();

    // Update the like icon color immediately in post cards
    const postCards = document.querySelectorAll('.post-card');
    postCards.forEach(card => {
        const heartIcon = card.querySelector('.fa-heart');
        if (!heartIcon) return;
        const cardPostId = parseInt(card.getAttribute('data-post-id'));
        if (cardPostId === postId) {
            if (appState.likedPosts.includes(postId)) {
                heartIcon.classList.add('liked');
            } else {
                heartIcon.classList.remove('liked');
            }
            // Update the like count text
            const likeCountSpan = heartIcon.nextElementSibling;
            if (likeCountSpan) {
                likeCountSpan.textContent = post.likes;
            }
        }
    });

    // Update the like icon in post detail modal if it's open
    const postModal = document.getElementById('postModal');
    if (postModal && postModal.style.display === 'block') {
        const modalHeartIcons = postModal.querySelectorAll('.fa-heart');
        modalHeartIcons.forEach(heartIcon => {
            if (appState.likedPosts.includes(postId)) {
                heartIcon.classList.add('liked');
            } else {
                heartIcon.classList.remove('liked');
            }
            // Update the like count text
            const likeCountSpan = heartIcon.nextElementSibling;
            if (likeCountSpan) {
                likeCountSpan.textContent = post.likes;
            }
        });
    }
}

function addComment(event, postId) {
    event.preventDefault();
    
    if (!appState.isLoggedIn) {
        showToast('Please login to comment!', 'error');
        openModal('login');
        return;
    }
    
    const commentText = document.getElementById('commentText').value.trim();
    if (!commentText) {
        showToast('Comment cannot be empty!', 'error');
        return;
    }
    
    const post = appState.posts.find(p => p.id === postId);
    if (!post) return;
    
    const newComment = {
        author: appState.currentUser.name,
        text: commentText,
        date: 'Just now'
    };
    
    post.comments.push(newComment);
    
    // Refresh the post detail view
    openPostDetail(post);
    
    showToast('Comment added successfully!', 'success');
}

// Categories
function renderCategoriesPreview() {
    renderCategories('categoriesPreview', appState.categories.slice(0, 6));
}

function renderAllCategories() {
    renderCategories('allCategories', appState.categories);
}

function renderCategories(containerId, categories) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    categories.forEach(category => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.onclick = () => filterByCategory(category.name);
        
        card.innerHTML = `
            <i class="${category.icon} category-icon"></i>
            <h3 class="category-name">${category.name}</h3>
            <p class="category-description">${category.description}</p>
            ${containerId === 'allCategories' ? `<span style="background: rgba(138, 43, 226, 0.1); color: #8A2BE2; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 600;">${category.count} Posts</span>` : ''}
        `;
        
        container.appendChild(card);
    });
}

function filterByCategory(categoryName) {
    appState.filteredPosts = appState.posts.filter(post => post.category === categoryName);
    document.getElementById('postsTitle').textContent = categoryName + ' Stories';
    renderPosts();
    showSection('home');
    setTimeout(() => scrollToElement('postsSection'), 100);
}

function populatePostCategories() {
    const select = document.getElementById('postCategory');
    select.innerHTML = '<option value="">Select Category</option>';
    
    appState.categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = category.name;
        select.appendChild(option);
    });
}

// Search
function searchPosts() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!query) {
        appState.filteredPosts = [...appState.posts];
        document.getElementById('postsTitle').textContent = 'Featured Stories';
    } else {
        appState.filteredPosts = appState.posts.filter(post =>
            post.title.toLowerCase().includes(query) ||
            post.excerpt.toLowerCase().includes(query) ||
            post.author.toLowerCase().includes(query) ||
            post.tags.some(tag => tag.toLowerCase().includes(query))
        );
        document.getElementById('postsTitle').textContent = 'Search Results';
    }
    
    renderPosts();
    scrollToElement('postsSection');
}

function handleSearchKeyPress(event) {
    if (event.keyCode === 13) {
        searchPosts();
    }
}

// Sidebar
function openSidebar() {
    document.getElementById('sidebar').classList.add('active');
    document.getElementById('sidebarOverlay').classList.add('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

function showMyPosts() {
    if (!appState.currentUser) return;
    
    appState.filteredPosts = appState.posts.filter(post => post.author === appState.currentUser.name);
    document.getElementById('postsTitle').textContent = 'My Posts';
    renderPosts();
    closeSidebar();
    showSection('home');
    setTimeout(() => scrollToElement('postsSection'), 100);
}

// Utilities
function handleStartWriting() {
    if (appState.isLoggedIn) {
        openModal('createPost');
    } else {
        openModal('login');
    }
}

function loadMorePosts() {
    // Simulate loading more posts
    const morePosts = [
        {
            id: Date.now() + 1,
            title: 'The Art of Minimalist Living',
            excerpt: 'Discovering joy and freedom through intentional simplicity and mindful consumption...',
            content: 'Minimalism is not about having less for the sake of having less. It\'s about making room for what matters most.',
            author: 'Rudra_karelia',
            date: '3 days ago',
            tags: ['Lifestyle', 'Minimalism'],
            category: 'Lifestyle',
            icon: 'fas fa-leaf',
            gradient: 'linear-gradient(45deg, #4ecdc4, #44a08d)',
            views: 567,
            likes: 78,
            comments: []
        }
    ];
    
    appState.posts = [...appState.posts, ...morePosts];
    appState.filteredPosts = [...appState.posts];
    renderPosts();
    showToast('More posts loaded!', 'success');
}

function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toast.className = `toast ${type}`;
    toastMessage.textContent = message;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

function submitContact(event) {
    event.preventDefault();
    showToast('Message sent successfully! We\'ll get back to you soon.', 'success');
    clearForm('contactSection');
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', initApp);
