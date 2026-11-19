import { useEffect, useId, useRef, useState } from 'react'
import { getCurrencyName, matchesQuery } from './currencies.js'

// 검색할 수 있는 통화 선택 상자
// - myCodes: 기본 + 사용자가 추가한 통화 (항상 보임)
// - extraCodes: 검색해서 추가할 수 있는 나머지 통화 (온라인일 때만)
// - onSelect(code, isNew): isNew가 true면 새로 추가한 통화
export default function CurrencyPicker({ label, value, onSelect, myCodes, extraCodes, canAdd }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const inputRef = useRef(null)
  const id = useId()

  const trimmed = query.trim()
  const mine = myCodes.filter((code) => matchesQuery(code, trimmed))
  const others = canAdd && trimmed ? extraCodes.filter((code) => matchesQuery(code, trimmed)) : []
  const items = [
    ...mine.map((code) => ({ code, isNew: false })),
    ...others.map((code) => ({ code, isNew: true })),
  ]

  // 열리면 검색칸에 커서를 둡니다.
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // 바깥을 누르면 닫습니다.
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  // 키보드로 고른 항목이 보이도록 스크롤합니다.
  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, id])

  const openList = () => {
    setQuery('')
    setActive(Math.max(0, myCodes.indexOf(value)))
    setOpen(true)
  }

  const choose = (item) => {
    onSelect(item.code, item.isNew)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (items[active]) choose(items[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  const renderItem = (item, index) => (
    <li
      key={item.code}
      id={`${id}-opt-${index}`}
      role="option"
      aria-selected={item.code === value}
      className={`picker-option${index === active ? ' active' : ''}`}
      onPointerEnter={() => setActive(index)}
      onClick={() => choose(item)}
    >
      <span className="picker-code">{item.code}</span>
      <span className="picker-name">{getCurrencyName(item.code)}</span>
      {item.isNew && <span className="picker-add">+ 추가</span>}
    </li>
  )

  return (
    <div className="picker" ref={rootRef}>
      <span className="picker-label" id={`${id}-label`}>
        {label}
      </span>
      <button
        ref={buttonRef}
        type="button"
        className="picker-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : openList())}
      >
        <span id={`${id}-value`}>
          <strong>{value}</strong> · {getCurrencyName(value)}
        </span>
        <span aria-hidden="true">▾</span>
      </button>

      {open && (
        <div className="picker-panel">
          <input
            ref={inputRef}
            className="picker-search"
            type="search"
            placeholder="나라, 통화 이름, 코드로 검색 (예: 일본, 엔화, JPY)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={items[active] ? `${id}-opt-${active}` : undefined}
          />

          <ul className="picker-list" id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}>
            {mine.map((item, i) => renderItem(items[i], i))}
            {others.length > 0 && (
              <li className="picker-section" role="presentation">
                검색 결과에서 추가하기
              </li>
            )}
            {others.map((_, i) => renderItem(items[mine.length + i], mine.length + i))}
            {items.length === 0 && (
              <li className="picker-empty" role="presentation">
                검색 결과가 없습니다.
              </li>
            )}
          </ul>

          <p className="picker-hint">
            {canAdd
              ? '목록에 없는 통화는 검색하면 추가할 수 있어요.'
              : '인터넷에 연결되면 다른 통화를 검색해서 추가할 수 있어요.'}
          </p>
        </div>
      )}
    </div>
  )
}
