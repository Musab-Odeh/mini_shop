import { useEffect, useId, useMemo, useRef, useState } from "react";
import styles from "../styles/CheckoutModal.module.css";
import {
  extractFirstName,
  isCheckoutFormValid,
  validateCheckoutForm,
  type CheckoutField,
  type CheckoutFormValues,
} from "../utils/checkoutValidation";
import { formatCurrency } from "../utils/pricing";
import { Button } from "./ui/Button";

interface OrderConfirmation {
  orderNumber: number;
  customerFirstName: string;
}

interface CheckoutModalProps {
  isOpen: boolean;
  totalAmount: number;
  onClose: () => void;
  onConfirmOrder: (values: CheckoutFormValues) => number;
}

const INITIAL_VALUES: CheckoutFormValues = {
  fullName: "",
  email: "",
  address: "",
};

const INITIAL_TOUCHED: Record<CheckoutField, boolean> = {
  fullName: false,
  email: false,
  address: false,
};

export function CheckoutModal({
  isOpen,
  totalAmount,
  onClose,
  onConfirmOrder,
}: CheckoutModalProps) {
  const headingId = useId();
  const fullNameInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<CheckoutFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Record<CheckoutField, boolean>>(INITIAL_TOUCHED);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(
    null
  );

  const errors = useMemo(() => validateCheckoutForm(values), [values]);
  const isFormValid = isCheckoutFormValid(errors);

  // Lock body scroll, handle Escape, and focus first input when opened
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (!confirmation) {
      fullNameInputRef.current?.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, confirmation]);

  // Reset form state cleanly when modal closes
  useEffect(() => {
    if (!isOpen) {
      setValues(INITIAL_VALUES);
      setTouched(INITIAL_TOUCHED);
      setHasSubmitted(false);
      setConfirmation(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shouldShowError = (field: CheckoutField) =>
    Boolean(errors[field]) && (touched[field] || hasSubmitted);

  const handleChange = (field: CheckoutField, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
  };

  const handleBlur = (field: CheckoutField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setTouched({ fullName: true, email: true, address: true });

    if (!isFormValid) {
      const firstInvalidField = (
        ["fullName", "email", "address"] as CheckoutField[]
      ).find((field) => Boolean(errors[field]));

      if (firstInvalidField === "fullName") {
        fullNameInputRef.current?.focus();
      } else if (firstInvalidField) {
        document.getElementById(`checkout-${firstInvalidField}`)?.focus();
      }
      return;
    }

    const orderNumber = onConfirmOrder({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
    });

    setConfirmation({
      orderNumber,
      customerFirstName: extractFirstName(values.fullName),
    });
  };

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        {confirmation ? (
          <div className={styles.confirmation}>
            <div className={styles.successIcon} aria-hidden="true">
              ✓
            </div>
            <h2 id={headingId} className={styles.successTitle}>
              Thanks, {confirmation.customerFirstName}!
            </h2>
            <p className={styles.successText}>
              Order #{confirmation.orderNumber} is confirmed. Your cart has been
              cleared.
            </p>
            <Button
              variant="secondary"
              className={styles.continueBtn}
              onClick={onClose}
            >
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.header}>
              <h2 id={headingId} className={styles.eyebrow}>
                CHECKOUT FORM
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Close checkout modal"
              >
                ×
              </button>
            </div>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.field}>
                <label htmlFor="checkout-fullName" className={styles.label}>
                  Full name
                </label>
                <input
                  ref={fullNameInputRef}
                  id="checkout-fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Sara Ali"
                  value={values.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  onBlur={() => handleBlur("fullName")}
                  aria-invalid={shouldShowError("fullName")}
                  aria-describedby={
                    shouldShowError("fullName")
                      ? "checkout-fullName-error"
                      : undefined
                  }
                  className={`${styles.input} ${
                    shouldShowError("fullName") ? styles.inputError : ""
                  }`}
                />
                {shouldShowError("fullName") && (
                  <p
                    id="checkout-fullName-error"
                    role="alert"
                    className={styles.errorText}
                  >
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="checkout-email" className={styles.label}>
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  placeholder="sara@example.com"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  aria-invalid={shouldShowError("email")}
                  aria-describedby={
                    shouldShowError("email")
                      ? "checkout-email-error"
                      : undefined
                  }
                  className={`${styles.input} ${
                    shouldShowError("email") ? styles.inputError : ""
                  }`}
                />
                {shouldShowError("email") && (
                  <p
                    id="checkout-email-error"
                    role="alert"
                    className={styles.errorText}
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="checkout-address" className={styles.label}>
                  Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Street, city"
                  value={values.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  onBlur={() => handleBlur("address")}
                  aria-invalid={shouldShowError("address")}
                  aria-describedby={
                    shouldShowError("address")
                      ? "checkout-address-error"
                      : undefined
                  }
                  className={`${styles.input} ${
                    shouldShowError("address") ? styles.inputError : ""
                  }`}
                />
                {shouldShowError("address") && (
                  <p
                    id="checkout-address-error"
                    role="alert"
                    className={styles.errorText}
                  >
                    {errors.address}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!isFormValid}
                className={styles.submitBtn}
              >
                Place order · {formatCurrency(totalAmount)}
              </button>

              <p className={styles.helperNote}>
                Disabled until every field is valid
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}