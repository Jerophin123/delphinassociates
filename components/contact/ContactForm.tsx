"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle, AlertCircle } from "lucide-react";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    if (!formData.name || !formData.email || !formData.phone || !formData.subject || !formData.message) {
      setError("Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to send message. Please try again.");
      }

      setIsSubmitted(true);
      setIsSubmitting(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      setTimeout(() => {
        setIsSubmitted(false);
      }, 6000);
    } catch (err: any) {
      console.error("Error saving contact:", err);
      const errorMessage = err?.message || "Failed to submit form. Please try again or contact us directly.";
      setError(errorMessage);
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const field =
    "peer w-full border-0 border-b border-ink/20 bg-transparent px-0 pb-3 pt-6 text-base text-ink outline-none transition-colors focus:border-gold-600 focus:ring-0";
  const label =
    "pointer-events-none absolute left-0 top-6 origin-left font-display text-sm font-semibold uppercase tracking-[0.18em] text-ink/50 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:scale-90 peer-focus:text-gold-700 peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-90";

  return (
    <div className="h-full">
      <h2 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-ink sm:text-5xl">
        Tell us about <span className="text-gold-600">your project.</span>
      </h2>
      <p className="mt-4 text-ink/60">We typically respond within 24 hours.</p>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 flex items-center gap-2 overflow-hidden border-l-2 border-red-600 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {isSubmitted ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 border border-ink/15 p-10 text-center">
          <CheckCircle className="mx-auto h-14 w-14 text-gold-600" />
          <p className="mt-4 font-display text-2xl font-bold uppercase">Thank you!</p>
          <p className="mt-2 text-ink/60">We&apos;ll get back to you as soon as possible.</p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="relative">
              <input type="text" id="name" name="name" required autoComplete="name" placeholder=" " value={formData.name} onChange={handleChange} className={field} />
              <label htmlFor="name" className={label}>Full name *</label>
            </div>
            <div className="relative">
              <input type="email" id="email" name="email" required autoComplete="email" placeholder=" " value={formData.email} onChange={handleChange} className={field} />
              <label htmlFor="email" className={label}>Email *</label>
            </div>
            <div className="relative">
              <input type="tel" id="phone" name="phone" required autoComplete="tel" inputMode="tel" placeholder=" " value={formData.phone} onChange={handleChange} className={field} />
              <label htmlFor="phone" className={label}>Phone *</label>
            </div>
            <div className="relative">
              <label htmlFor="subject" className="sr-only">Project type</label>
              <select
                id="subject"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className={`${field} appearance-none ${formData.subject ? "" : "font-display text-sm font-semibold uppercase tracking-[0.18em] text-ink/50"}`}
              >
                <option value="">Project type *</option>
                <option value="residential">Residential Construction</option>
                <option value="industrial">Industrial &amp; Commercial</option>
                <option value="institutional">Institutional Buildings</option>
                <option value="church">Church Buildings</option>
                <option value="consultancy">Consultancy Services</option>
                <option value="other">Other Inquiry</option>
              </select>
              <span className="pointer-events-none absolute bottom-3 right-0 text-ink/40" aria-hidden>▾</span>
            </div>
          </div>
          <div className="relative">
            <textarea id="message" name="message" required rows={5} placeholder=" " value={formData.message} onChange={handleChange} className={`${field} resize-none`} />
            <label htmlFor="message" className={label}>Plot size, location, what you want to build *</label>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink/50">By submitting, you agree that we may contact you regarding your inquiry.</p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative inline-flex h-14 items-center justify-center gap-3 overflow-hidden bg-ink pl-7 pr-2.5 font-display text-sm font-semibold uppercase tracking-[0.18em] text-paper disabled:opacity-60"
            >
              <span className="absolute inset-0 translate-y-full bg-gold-metal transition-transform duration-500 ease-expo group-hover:translate-y-0" aria-hidden />
              <span className="relative transition-colors duration-500 group-hover:text-ink">{isSubmitting ? "Sending..." : "Send enquiry"}</span>
              <span className="relative flex h-9 w-9 items-center justify-center bg-gold-500 text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-gold-300">
                <Send className="h-4 w-4" aria-hidden />
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
