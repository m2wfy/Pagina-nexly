export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
}

export interface UserAccount {
  email: string;
  password: string;
  name: string;
}

const USERS_KEY = 'nexly_users';
const CURRENT_USER_KEY = 'nexly_current_user';

export const auth = {
  register: (email: string, password: string, name: string): { success: boolean; error?: string } => {
    const users = getUsers();
    
    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Esta cuenta ya existe' };
    }

    const newUser: UserAccount = { email, password, name };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    return { success: true };
  },

  login: (email: string, password: string): { success: boolean; user?: User; error?: string } => {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, error: 'Cuenta no existente o credenciales incorrectas' };
    }

    const currentUser: User = {
      id: email,
      email: user.email,
      name: user.name,
    };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    return { success: true, user: currentUser };
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!auth.getCurrentUser();
  },

  updateProfile: (updates: Partial<User>): { success: boolean; error?: string } => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser) {
      return { success: false, error: 'No hay usuario autenticado' };
    }

    const updatedUser = { ...currentUser, ...updates };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    
    // Also update in the users list
    const users = getUsers();
    const userIdx = users.findIndex(u => u.email === currentUser.email);
    if (userIdx !== -1) {
      users[userIdx] = { ...users[userIdx], ...updates };
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    window.dispatchEvent(new CustomEvent('profile-updated'));
    return { success: true };
  },

  getUserById: (id: string): User | null => {
    // If it's the current user, return from current user key for consistency
    const currentUser = auth.getCurrentUser();
    if (currentUser && currentUser.id === id) return currentUser;

    const users = getUsers();
    const user = users.find(u => u.email === id); // We use email as ID
    
    if (user) {
      return {
        id: user.email,
        email: user.email,
        name: user.name,
        avatar: (user as any).avatar,
        bio: (user as any).bio,
        location: (user as any).location,
        website: (user as any).website,
      };
    }

    // Fallback for mock demo users (Elena & Carlos)
    if (id === '2') {
      return {
        id: '2',
        email: 'elena@example.com',
        name: 'Elena Smith',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
        bio: 'Amante de la montaña, fotógrafa de paisajes y entusiasta del diseño minimalista. Siempre buscando la próxima aventura. 🏔️📸✨'
      };
    }
    if (id === '3') {
      return {
        id: '3',
        email: 'carlos@example.com',
        name: 'Carlos Rodríguez',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
        bio: 'Chef apasionado, viajero incansable y amante de la buena música. La vida es mejor con una buena comida y amigos. 🍝🍷🎸'
      };
    }

    return null;
  },

  toggleFollow: (targetUserId: string): { following: boolean } => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser) return { following: false };

    const followingKey = `following_${currentUser.id}`;
    const following = JSON.parse(localStorage.getItem(followingKey) || '[]');
    
    const isFollowing = following.includes(targetUserId);
    let newFollowing;

    if (isFollowing) {
      newFollowing = following.filter((id: string) => id !== targetUserId);
    } else {
      newFollowing = [...following, targetUserId];
    }

    localStorage.setItem(followingKey, JSON.stringify(newFollowing));
    return { following: !isFollowing };
  },

  isFollowing: (targetUserId: string): boolean => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser) return false;

    const followingKey = `following_${currentUser.id}`;
    const following = JSON.parse(localStorage.getItem(followingKey) || '[]');
    return following.includes(targetUserId);
  },

  getStats: (userId: string) => {
    const following = JSON.parse(localStorage.getItem(`following_${userId}`) || '[]').length;
    
    // Calculate followers by checking all following lists
    let followers = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('following_')) {
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        if (list.includes(userId)) followers++;
      }
    }

    return { followers, following };
  },

  verifyPassword: (password: string): boolean => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser) return false;
    
    const users = getUsers();
    const user = users.find(u => u.email === currentUser.email);
    return user?.password === password;
  },

  updatePassword: (currentPassword: string, newPassword: string): { success: boolean; error?: string } => {
    if (!auth.verifyPassword(currentPassword)) {
      return { success: false, error: 'La contraseña actual es incorrecta' };
    }

    const currentUser = auth.getCurrentUser();
    const users = getUsers();
    const userIdx = users.findIndex(u => u.email === currentUser?.email);
    
    if (userIdx !== -1) {
      users[userIdx].password = newPassword;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return { success: true };
    }

    return { success: false, error: 'No se pudo actualizar la contraseña' };
  },

  updateEmail: (currentPassword: string, newEmail: string): { success: boolean; error?: string } => {
    if (!auth.verifyPassword(currentPassword)) {
      return { success: false, error: 'La contraseña actual es incorrecta' };
    }

    const users = getUsers();
    if (users.find(u => u.email === newEmail)) {
      return { success: false, error: 'Este correo ya está en uso' };
    }

    const currentUser = auth.getCurrentUser();
    if (!currentUser) return { success: false, error: 'No hay sesión activa' };

    const oldEmail = currentUser.email;
    const userIdx = users.findIndex(u => u.email === oldEmail);
    
    if (userIdx !== -1) {
      // Update users list
      users[userIdx].email = newEmail;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      // Update current session
      const updatedUser = { ...currentUser, id: newEmail, email: newEmail };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));

      // Migrate other data linked to old email (following/followers)
      const followingKey = `following_${oldEmail}`;
      const followingData = localStorage.getItem(followingKey);
      if (followingData) {
        localStorage.setItem(`following_${newEmail}`, followingData);
        localStorage.removeItem(followingKey);
      }

      // Update following references in other users (this is more complex, but for local storage mock it's simpler)
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('following_')) {
          let list = JSON.parse(localStorage.getItem(key) || '[]');
          if (list.includes(oldEmail)) {
            list = list.map((id: string) => id === oldEmail ? newEmail : id);
            localStorage.setItem(key, JSON.stringify(list));
          }
        }
      }

      return { success: true };
    }

    return { success: false, error: 'No se pudo actualizar el correo' };
  },

  requestPasswordReset: (email: string): { success: boolean; code?: string; error?: string } => {
    const users = getUsers();
    if (!users.find(u => u.email === email)) {
      return { success: false, error: 'Este correo no está registrado' };
    }

    // Generate a mock 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in localStorage for persistence during the flow
    localStorage.setItem(`reset_code_${email}`, JSON.stringify({
      code,
      expiry: Date.now() + 15 * 60 * 1000 // 15 minutes
    }));

    return { success: true, code };
  },

  resetPasswordWithCode: (email: string, code: string, newPassword: string): { success: boolean; error?: string } => {
    const stored = localStorage.getItem(`reset_code_${email}`);
    if (!stored) return { success: false, error: 'No hay una solicitud de recuperación activa' };

    const { code: savedCode, expiry } = JSON.parse(stored);
    
    if (Date.now() > expiry) {
      localStorage.removeItem(`reset_code_${email}`);
      return { success: false, error: 'El código ha expirado' };
    }

    if (savedCode !== code) {
      return { success: false, error: 'Código de verificación incorrecto' };
    }

    // Code is valid, update password
    const users = getUsers();
    const userIdx = users.findIndex(u => u.email === email);
    
    if (userIdx !== -1) {
      users[userIdx].password = newPassword;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.removeItem(`reset_code_${email}`);
      return { success: true };
    }

    return { success: false, error: 'Error al actualizar la contraseña' };
  },

  // ─── Admin Auth ────────────────────────────────────────────────────────────
  adminLogin: (email: string, password: string): { success: boolean; error?: string } => {
    const ADMIN_EMAIL = 'admin@nexly.com';
    const ADMIN_PASSWORD = 'Admin@2026!';
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem('nexly_admin_session', 'true');
      return { success: true };
    }
    return { success: false, error: 'Credenciales de administrador incorrectas' };
  },

  isAdmin: (): boolean => {
    return localStorage.getItem('nexly_admin_session') === 'true';
  },

  adminLogout: (): void => {
    localStorage.removeItem('nexly_admin_session');
  },

  // ─── User Management ────────────────────────────────────────────────────────
  getAllUsers: (): (UserAccount & { banned?: boolean; bio?: string; avatar?: string })[] => {
    return getUsers() as any;
  },

  banUser: (email: string): void => {
    const users = getUsers() as any[];
    const idx = users.findIndex((u) => u.email === email);
    if (idx !== -1) {
      users[idx].banned = true;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  unbanUser: (email: string): void => {
    const users = getUsers() as any[];
    const idx = users.findIndex((u) => u.email === email);
    if (idx !== -1) {
      users[idx].banned = false;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  isBanned: (email: string): boolean => {
    const users = getUsers() as any[];
    const user = users.find((u) => u.email === email);
    return user?.banned === true;
  },

  // ─── Warning System ────────────────────────────────────────────────────────
  warnUser: (email: string, reason: string): void => {
    const users = getUsers() as any[];
    const idx = users.findIndex((u) => u.email === email);
    if (idx !== -1) {
      if (!users[idx].warnings) users[idx].warnings = [];
      users[idx].warnings.push({
        id: `warn-${Date.now()}`,
        reason,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  getWarnings: (email: string): { id: string; reason: string; timestamp: string }[] => {
    const users = getUsers() as any[];
    const user = users.find((u) => u.email === email);
    return user?.warnings || [];
  },

  // ─── Role Management ───────────────────────────────────────────────────────
  updateRole: (email: string, role: 'admin' | 'moderator' | 'user'): void => {
    const users = getUsers() as any[];
    const idx = users.findIndex((u) => u.email === email);
    if (idx !== -1) {
      users[idx].role = role;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },
};

function getUsers(): UserAccount[] {
  const usersStr = localStorage.getItem(USERS_KEY);
  return usersStr ? JSON.parse(usersStr) : [];
}