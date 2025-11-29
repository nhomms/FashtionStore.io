import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set) => ({
      cart: [],
      user: null,
      isAuthChecked: false, // <-- NEW: Flag to track if the initial auth check is done
      wishlist: [],

      addToCart: (product) =>
        set((state) => {
          const existingIndex = state.cart.findIndex(
            (item) =>
              item.id === product.id &&
              item.size === product.size &&
              item.color === product.color
          )

          if (existingIndex > -1) {
            const newCart = [...state.cart]
            newCart[existingIndex].quantity += product.quantity
            return { cart: newCart }
          }

          return { cart: [...state.cart, product] }
        }),

      removeFromCart: (index) =>
        set((state) => ({
          cart: state.cart.filter((_, i) => i !== index),
        })),

      updateQuantity: (index, quantity) =>
        set((state) => {
          const newCart = [...state.cart]
          newCart[index].quantity = quantity
          return { cart: newCart }
        }),

      clearCart: () => set({ cart: [] }),

      addToWishlist: (product) =>
        set((state) => {
          const exists = state.wishlist.some(
            (item) =>
              item.id === product.id &&
              item.size === product.size &&
              item.color === product.color
          )

          if (exists) {
            return state
          }

          return { wishlist: [...state.wishlist, product] }
        }),

      removeFromWishlist: (index) =>
        set((state) => ({
          wishlist: state.wishlist.filter((_, i) => i !== index),
        })),

      setUser: (user) => set({ user }),

      setIsAuthChecked: (status) => set({ isAuthChecked: status }), // <-- NEW: Setter function

      logout: () => set({ user: null, cart: [], wishlist: [], isAuthChecked: true }), // Keep isAuthChecked true after logout
    }),
    {
      name: 'fashion-store',
    }
  )
)