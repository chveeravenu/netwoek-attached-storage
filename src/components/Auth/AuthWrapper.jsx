import Login from './Login';

export default function AuthWrapper({ onLoginSuccess }) {
  return <Login onLoginSuccess={onLoginSuccess} />;
}
