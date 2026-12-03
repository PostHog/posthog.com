import { createContext, useContext } from 'react'

export const ProductContext = createContext<any>(null)

export const useCurrentProduct = (): any => useContext(ProductContext)
