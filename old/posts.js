const API_URL = 'https://jsonplaceholder.typicode.com/posts/';
const STORAGE_KEY = 'savedPost';
let currentPost = null;

function byId(id) {
    return document.getElementById(id);
}

function showError(msg) {
    byId('post-output').textContent = '';
    byId('post-status').textContent = '';
    byId('post-error').textContent = msg;
    currentPost = null;
}

function showPost(post) {
    let output = byId('post-output');
    output.textContent = '';
    byId('post-error').textContent = '';
    byId('post-status').textContent = '';

    let title = document.createElement('h3');
    title.textContent = 'Post #' + post.id + ': ' + post.title;
    let body = document.createElement('p');
    body.textContent = post.body;
    output.appendChild(title);
    output.appendChild(body);
    currentPost = post;
}

function validateId(raw) {
    let value = raw.trim();
    if (value === '') {
        return 'Enter a post ID.';
    }
    if (!/^\d+$/.test(value)) {
        return 'Post ID must be a whole number.';
    }
    let id = Number(value);
    if (id < 1 || id > 100) {
        return 'Post ID must be between 1 and 100.';
    }
    return '';
}

async function findPost() {
    let raw = byId('post-id').value;
    let error = validateId(raw);
    if (error) {
        showError(error);
        return;
    }
    let id = Number(raw.trim());
    let button = byId('find-post');
    button.disabled = true;
    try {
        let response = await fetch(API_URL + id);
        if (!response.ok) {
            throw new Error("Post could not be loaded");
        }
        let post = await response.json();
        showPost(post);
    } catch (err) {
        if (err.message === 'Post could not be loaded') {
            showError('Post could not be loaded. Post #' + id + ' does not exist or the server returned an error.');
        } else {
            showError('Request failed. Check your internet connection and try again.');
        }
    } finally {
        button.disabled = false;
    }
}

function savePost() {
    if (!currentPost) {
        byId('post-status').textContent = '';
        byId('post-error').textContent = 'Nothing to save. Find a post first.';
        return;
    }
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentPost));
        byId('post-error').textContent = '';
        byId('post-status').textContent = 'Post saved.';
    } catch (err) {
        byId('post-status').textContent = '';
        byId('post-error').textContent = 'Could not save the post in this browser.';
    }
}

function showSavedPost() {
    let raw = null;
    try {
        raw = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
        raw = null;
    }
    if (raw === null) {
        showError('No saved post was found.');
        return;
    }
    let post;
    try {
        post = JSON.parse(raw);
    } catch (err) {
        showError('Saved post is corrupted and cannot be shown.');
        return;
    }
    if (!post || typeof post !== 'object' || post.id === undefined || typeof post.title !== 'string' || typeof post.body !== 'string') {
        showError('Saved post is corrupted and cannot be shown.');
        return;
    }
    showPost(post);
}

byId('find-post').addEventListener('click', findPost);
byId('save-post').addEventListener('click', savePost);
byId('show-saved').addEventListener('click', showSavedPost);

byId('post-id').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        findPost();
    }
});
