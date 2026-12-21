import Icon, { iconNames } from "../components/Icon";

export function Field({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
  maxLength = 2000,
}) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      <input
        className="a-input"
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        maxLength={type === "number" ? undefined : maxLength}
        onChange={(event) =>
          onChange(type === "number" ? Number(event.target.value) : event.target.value)
        }
      />
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  rows = 4,
  placeholder,
  maxLength = 4000,
}) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      <textarea
        className="a-textarea"
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function Select({ label, value, onChange, options, hint }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-select">
        <select value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => {
            const item = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            );
          })}
        </select>
        <Icon name="chevron" size={15} />
      </div>
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="a-toggle">
      <span className="a-toggle__text">
        <strong>{label}</strong>
        {hint && <span>{hint}</span>}
      </span>
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-toggle__switch" />
    </label>
  );
}

export function ImageField({ label, value, onChange, hint }) {
  return (
    <div className="a-image-field">
      <div className="a-image-field__preview">
        {value ? (
          <img src={value} alt="" />
        ) : (
          <Icon name="image" size={22} />
        )}
      </div>
      <div className="a-image-field__body">
        <Field
          label={label}
          value={value}
          onChange={onChange}
          placeholder="/images/photo.webp"
          hint={hint || "Укажите путь к файлу в папке public/images или ссылку на изображение."}
        />
      </div>
    </div>
  );
}

export function ListField({ label, value = [], onChange, hint, rows = 6, maxLength = 12000 }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      <textarea
        className="a-textarea a-textarea--mono"
        rows={rows}
        value={value.join("\n")}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value.split("\n"))}
      />
      <span className="a-hint">{hint || "Одна строка — один пункт списка."}</span>
    </label>
  );
}

export function Panel({ title, description, children, className = "" }) {
  return (
    <section className={`a-panel ${className}`}>
      {(title || description) && (
        <header className="a-panel__head">
          {title && <h2>{title}</h2>}
          {description && <p>{description}</p>}
        </header>
      )}
      <div className="a-panel__body">{children}</div>
    </section>
  );
}

export function Grid({ cols = 2, children }) {
  return <div className={`a-grid a-grid--${cols}`}>{children}</div>;
}

export function ArrayEditor({
  items = [],
  onChange,
  create,
  title = "Элемент",
  addLabel,
  renderTitle,
  children,
}) {
  const add = () => {
    const blank = typeof create === "function" ? create() : create;
    onChange([...items, blank]);
  };

  const remove = (index) => {
    if (!window.confirm("Удалить этот элемент?")) return;
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  const move = (index, direction) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="a-array">
      {items.map((item, index) => (
        <div className="a-array__item" key={index}>
          <div className="a-array__head">
            <span className="a-array__num">{String(index + 1).padStart(2, "0")}</span>
            <strong>{renderTitle ? renderTitle(item, index) : `${title} ${index + 1}`}</strong>
            <div className="a-array__actions">
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} title="Выше">
                <Icon name="up" size={15} />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === items.length - 1}
                title="Ниже"
              >
                <Icon name="arrowDown" size={15} />
              </button>
              <button type="button" className="is-danger" onClick={() => remove(index)} title="Удалить">
                <Icon name="trash" size={15} />
              </button>
            </div>
          </div>
          <div className="a-array__body">
            {children(item, (patch) => {
              const next = [...items];
              next[index] = { ...item, ...patch };
              onChange(next);
            })}
          </div>
        </div>
      ))}

      <button type="button" className="a-add" onClick={add}>
        <Icon name="plus" size={17} />
        {addLabel || `Добавить: ${title.toLowerCase()}`}
      </button>
    </div>
  );
}

export const iconOptions = iconNames;
export const toneOptions = [
  { value: "violet", label: "Фиолетовый" },
  { value: "mint", label: "Мятный" },
  { value: "plum", label: "Сливовый" },
  { value: "sage", label: "Шалфейный" },
];
