import express from 'express';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const AVAILABLE_TAGS = [
  "medieval",
  "history",
  "war",
  "fantasy",
  "religion",
  "kingdom",
  "myth"
];

const availableTags = [
  'Tech',
  'Programming',
  'Web',
  'Design',
  'Backend',
  'Frontend'
];

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  res.locals.query = req.query.q || '';
  next();
});

let posts = [];



// Home
app.get('/', (req, res) => {
  const query = req.query.q || '';

  let filteredPosts = posts;

  if (query) {
    filteredPosts = posts.filter(post =>
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.content.toLowerCase().includes(query.toLowerCase())
    );
  }

  res.render('index', {
    posts: filteredPosts,
    query
  });
});


// Create page
app.get('/create', (req, res) => {
  res.render('create', { tags: AVAILABLE_TAGS });
});

// Create post
app.post('/create', (req, res) => {
  const { title, content } = req.body;

  let tags = req.body.tags || [];

  
  if (!Array.isArray(tags)) {
    tags = [tags];
  }

  const id = Date.now().toString();

  posts.push({
    id,
    title,
    content,
    tags
  });

  res.redirect('/');
});

// View post
app.get('/post/:id', (req, res) => {
  const post = posts.find(p => p.id === req.params.id);
  post ? res.render('post', { post }) : res.send('Post not found');
});

// Delete post
app.post('/delete/:id', (req, res) => {
  posts = posts.filter(post => post.id !== req.params.id);
  res.redirect('/');
});

// Edit page
app.get('/edit/:id', (req, res) => {
  const post = posts.find(p => p.id === req.params.id);
  post ? res.render('edit', { post, tags: AVAILABLE_TAGS }) : res.send('Post not found');
});

// Update post
app.post('/edit/:id', (req, res) => {
  const post = posts.find(p => p.id === req.params.id);
  if (!post) return res.redirect('/');

  post.title = req.body.title;
  post.content = req.body.content;
  
  let tags = req.body.tags || [];
  if (!Array.isArray(tags)) {
    tags = [tags];
  }
  post.tags = tags;

  res.redirect('/');
});

// Create page with tags
app.get('/create', (req, res) => {
  res.render('create', { tags: AVAILABLE_TAGS });
});

// Filter by tag
app.get('/tag/:tag', (req, res) => {
  const tag = req.params.tag;

  const filteredPosts = posts.filter(post =>
    post.tags.includes(tag)
  );

  res.render('index', {
    posts: filteredPosts
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});