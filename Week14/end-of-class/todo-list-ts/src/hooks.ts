import {useDispatch, useSelector} from 'react-redux'
import type {RootState, AppDispatch} from './store'

// Write these once, import them everywhere instead of the plain hooks.
// useAppSelector knows the whole shape of the store, so state.todos.itms
// is an error in the editor rather than undefined in the browser.
// useAppDispatch knows that thunks are dispatchable.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
