import React, { useState } from "react";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import "./PasswordInput.css";

export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;

export const STRONG_PASSWORD_MESSAGE =
  "Usa 8-72 caracteres con mayúscula, minúscula, número y símbolo.";

export interface PasswordRuleResult {
  key: string;
  label: string;
  met: boolean;
}

export const evaluatePassword = (password: string) => {
  const rules: PasswordRuleResult[] = [
    { key: "length", label: "8+ caracteres", met: password.length >= 8 && password.length <= 72 },
    { key: "upper", label: "1 mayúscula (A-Z)", met: /[A-Z]/.test(password) },
    { key: "lower", label: "1 minúscula (a-z)", met: /[a-z]/.test(password) },
    { key: "digit", label: "1 número (0-9)", met: /\d/.test(password) },
    { key: "symbol", label: "1 símbolo (!@#$...)", met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = rules.filter((r) => r.met).length;

  let level: "empty" | "weak" | "fair" | "good" | "strong" = "empty";
  let label = "";

  if (password.length > 0) {
    if (score <= 2) {
      level = "weak";
      label = "Débil";
    } else if (score === 3) {
      level = "fair";
      label = "Media";
    } else if (score === 4) {
      level = "good";
      label = "Buena";
    } else {
      level = "strong";
      label = "Fuerte";
    }
  }

  return {
    rules,
    score,
    level,
    label,
    isStrong: STRONG_PASSWORD_REGEX.test(password),
  };
};

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  hasError?: boolean;
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ className = "form-input", hasError = false, ...props }, ref) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-input-wrapper">
      <input
        ref={ref}
        type={visible ? "text" : "password"}
        className={`${className} password-field ${hasError ? "input-error" : ""}`.trim()}
        {...props}
      />
      <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        tabIndex={-1}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
});

PasswordInput.displayName = "PasswordInput";

export const PasswordStrengthMeter: React.FC<{ password: string }> = ({
  password,
}) => {
  if (!password) return null;

  const { rules, score, level, label } = evaluatePassword(password);
  const activeSegments = Math.min(4, Math.max(1, Math.ceil((score / 5) * 4)));

  return (
    <div className="password-strength-box" aria-live="polite">
      <div className="strength-header">
        <span className="strength-caption">Seguridad de la contraseña</span>
        <span className={`strength-label level-${level}`}>{label}</span>
      </div>
      <div className="strength-bars">
        {[1, 2, 3, 4].map((seg) => (
          <span
            key={seg}
            className={`strength-bar ${
              seg <= activeSegments ? `filled level-${level}` : ""
            }`}
          />
        ))}
      </div>
      <ul className="password-checklist">
        {rules.map((rule) => (
          <li key={rule.key} className={rule.met ? "met" : ""}>
            {rule.met ? <Check size={13} /> : <Circle size={12} />}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
