import { PostData } from '../components/Post';

const POSTS_KEY = 'nexly_posts';

export const postsStore = {
  /**
   * Get all posts from localStorage, sorted newest-first.
   */
  getAll: (): PostData[] => {
    const raw = localStorage.getItem(POSTS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  /**
   * Get posts by a specific user (by userId).
   */
  getByUser: (userId: string): PostData[] => {
    return postsStore.getAll().filter(p => p.userId === userId);
  },

  /**
   * Save a new post to the store.
   */
  add: (post: PostData): void => {
    const posts = postsStore.getAll();
    posts.unshift(post); // Newest first
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    window.dispatchEvent(new CustomEvent('posts-updated'));
  },

  /**
   * Delete a post by id.
   */
  delete: (postId: string): void => {
    const posts = postsStore.getAll().filter(p => p.id !== postId);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    window.dispatchEvent(new CustomEvent('posts-updated'));
  },

  /**
   * Update an existing post.
   */
  update: (updatedPost: PostData): void => {
    const posts = postsStore.getAll().map(p => p.id === updatedPost.id ? updatedPost : p);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    window.dispatchEvent(new CustomEvent('posts-updated'));
  },

  /**
   * Seed the store with initial demo posts if empty.
   */
  seedIfEmpty: (): void => {
    if (postsStore.getAll().length === 0) {
      const demoPosts: PostData[] = [
        {
          id: 'demo-1',
          author: 'Elena Smith',
          userId: '2',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200',
          content: '¡Qué día tan increíble en las montañas! 🏔️ El aire fresco y las vistas son lo mejor para recargar energías. ¿Qué planes tienen para este fin de semana?',
          media: { type: 'image', url: 'https://images.unsplash.com/photo-1607206637161-97cf47a9a9df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200' },
          timestamp: 'Hace 2 horas',
          likes: 124,
          comments: [],
          shares: 5,
        },
        {
          id: 'demo-2',
          author: 'Carlos Rodríguez',
          userId: '3',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
          content: 'Compartiendo mi nueva receta favorita. ¿Alguien más ama la cocina italiana tanto como yo? Hoy preparé una pasta artesanal. 🍝🍷',
          media: { type: 'image', url: 'https://images.unsplash.com/photo-1700137805953-c5708d9cd955?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200' },
          timestamp: 'Hace 5 horas',
          likes: 89,
          comments: [],
          shares: 3,
        },
      ];
      localStorage.setItem(POSTS_KEY, JSON.stringify(demoPosts));
    }
  },
};
