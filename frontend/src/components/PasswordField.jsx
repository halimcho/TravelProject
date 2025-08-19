import { useState } from 'react'

export default function PasswordField({
  value,
  onChange,
  placeholder = '비밀번호',
  name,
  autoComplete = 'current-password',
  required = false,
}) {
  const [show, setShow] = useState(false)
  const peekDown = () => setShow(true)
  const peekUp = () => setShow(false)

  return (
    <div className="pw">
      <input
        className="input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        name={name}
        autoComplete={autoComplete}
        required={required}
      />
      <button
        type="button"
        className="peek"
        aria-label="비밀번호 보기"
        onMouseDown={peekDown}
        onMouseUp={peekUp}
        onMouseLeave={peekUp}
        onTouchStart={peekDown}
        onTouchEnd={peekUp}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M1.5 12s3.5-7 10.5-7 10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8"/>
        </svg>
      </button>
    </div>
  )
}
