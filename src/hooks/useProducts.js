
import useProductStore from '@store/useProductStore'

/**
 * Returns filtered + searched product list,
 * category state, and search state from the product store.
 */
export function useProducts() {
  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    getFiltered,
  } = useProductStore()

  const filtered = getFiltered()

  return {
    products: filtered,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
  }
}
