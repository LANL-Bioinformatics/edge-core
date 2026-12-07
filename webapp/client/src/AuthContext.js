import { createContext, useContext, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { setSsoAuthenticated } from 'src/redux/reducers/pageSlice'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true)
  const dispatch = useDispatch()

  useEffect(() => {
    async function fetchSession() {
      // Check if the user is authenticated via SSO
      // reset the SSO authenticated state before fetching
      dispatch(setSsoAuthenticated(false))
      // Clear any existing token in localStorage
      localStorage.removeItem('jwtToken')

      try {
        const response = await fetch('/api/user/auth')
        // Check if the request succeeded (status 200-299)
        if (!response.ok) {
          alert('API server error: ' + response.statusText)
          throw new Error(`HTTP error! Status: ${response.status}`)
        }

        // Parse the response body stream as JSON
        const data = await response.json()
        if (data.ssoAuthenticated) {
          dispatch(setSsoAuthenticated(true))
          // Set token to localStorage, if provided in the response.
          // Currently, the backend does not return a token in this endpoint, but this is a placeholder for future use.
          if (data.token) {
            localStorage.setItem('jwtToken', data.token)
          }
        } else {
          dispatch(setSsoAuthenticated(false))
        }
      } catch (error) {
        dispatch(setSsoAuthenticated(false)) // Default to false to require user/password and/or orcid login
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [])

  return <AuthContext.Provider value={{ loading }}>{!loading && children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
