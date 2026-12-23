import { useState } from "react";
import { useForm } from "react-hook-form";
import api from "../app/axios";

export default function useContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();
  const [status, setStatus] = useState(null);

  const submit = handleSubmit(async (values) => {
    setStatus(null);
    try {
      // A sleeping server can need up to a minute to start.
      await api.post("/public/contact", values, { timeout: 60_000 });
      reset();
      setStatus({
        type: "success",
        text: "Your message was sent. We will reply to your email.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        text:
          error.response?.data?.error?.message ||
          "Your message was not sent. Check your internet and try again.",
      });
    }
  });

  return { register, errors, submit, sending: isSubmitting, status };
}
