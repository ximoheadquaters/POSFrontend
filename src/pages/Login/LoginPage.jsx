import SignupPage from "../Signup/SignupPage";

export default function LoginPage() {
  return <SignupPage initialMode="signin" allowSignup={false} />;
}
