import { useMemo, useState } from "react";
import Icon from "../components/Icon";
import DoctorModal from "../components/DoctorModal";
import { useContent } from "../content/ContentContext";
import {
  clinicNames,
  formatSlotDate,
  futureDoctorSlots,
  matchesClinic,
} from "../lib/clinics";

export default function Doctors() {
  const { content, activeClinic, activeClinicData, clinics } = useContent();
  const { doctors } = content;
  const [filter, setFilter] = useState("Все");
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);

  const clinicDoctors = useMemo(
    () => doctors.items.filter((doctor) => matchesClinic(doctor, activeClinic)),
    [doctors.items, activeClinic]
  );

  const filtered = useMemo(() => {
    if (filter === "Все") return clinicDoctors;
    return clinicDoctors.filter((doctor) => doctor.tags?.includes(filter));
  }, [clinicDoctors, filter]);

  const visible = expanded ? filtered : filtered.slice(0, 6);

  const chooseFilter = (value) => {
    setFilter(value);
    setExpanded(false);
  };

  return (
    <section className="section doctors" id="doctors">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{doctors.eyebrow}</span>
            <h2>{doctors.title}</h2>
            <p>
              {activeClinicData
                ? `Специалисты клиники «${activeClinicData.name}». Нажмите на карточку врача, чтобы увидеть свободное время и записаться.`
                : `${doctors.text} Нажмите на карточку врача, чтобы увидеть свободное время и записаться.`}
            </p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href="#contacts">
              Помочь с выбором
              <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>

        <div className="doctors__filters" data-reveal>
          {doctors.filters.map((item) => {
            const count =
              item === "Все"
                ? clinicDoctors.length
                : clinicDoctors.filter((doctor) => doctor.tags?.includes(item)).length;
            if (item !== "Все" && count === 0 && activeClinic !== "all") return null;
            return (
              <button
                type="button"
                key={item}
                className={`filter-chip ${filter === item ? "is-active" : ""}`}
                onClick={() => chooseFilter(item)}
              >
                {item}
                {item === "Все" && <span>{count}</span>}
              </button>
            );
          })}
        </div>

        {activeClinic !== "all" && (
          <p className="doctors__clinic-note" data-reveal>
            <Icon name="pin" size={15} />
            Показаны специалисты клиники «{activeClinicData?.name}». Сменить клинику можно
            в шапке сайта.
          </p>
        )}

        <div className="doctors__grid">
          {visible.map((doctor, index) => {
            const nextSlot = futureDoctorSlots(doctor)[0];
            return (
              <article
                className="doctor-card doctor-card--clickable"
                key={doctor.id || doctor.name}
                data-reveal
                style={{ transitionDelay: `${(index % 3) * 60}ms` }}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(doctor)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(doctor);
                  }
                }}
                aria-label={`Открыть карточку врача ${doctor.name}`}
              >
                <div className="doctor-card__photo">
                  {doctor.photo ? (
                    <img src={doctor.photo} alt={doctor.name} loading="lazy" />
                  ) : (
                    <span className="doctor-card__placeholder">
                      {doctor.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")}
                    </span>
                  )}
                  <span className="doctor-card__price">{doctor.price}</span>
                  <span className="doctor-card__open">
                    <Icon name="calendar" size={15} />
                    {nextSlot ? formatSlotDate(nextSlot.date, { short: true }) : "Запись"}
                  </span>
                </div>

                <div className="doctor-card__body">
                  <h3>{doctor.name}</h3>
                  <p className="doctor-card__role">{doctor.role}</p>

                  <span className="doctor-card__clinic">
                    <Icon name="pin" size={13} />
                    {clinicNames(doctor, clinics) || "Семейная Практика"}
                  </span>

                  <div className="doctor-card__tags">
                    {doctor.specializations?.slice(0, 3).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <div className="doctor-card__footer">
                    <span className="doctor-card__place">
                      <Icon name="pin" size={15} />
                      {doctor.locations?.[0]}
                      {doctor.locations?.length > 1 && (
                        <em>+{doctor.locations.length - 1}</em>
                      )}
                    </span>
                    <button
                      type="button"
                      className="doctor-card__book"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelected(doctor);
                      }}
                    >
                      Записаться
                      <Icon name="arrowUpRight" size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="clinic-empty">
            <Icon name="user" size={26} />
            <p>По этому фильтру специалистов пока нет.</p>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => chooseFilter("Все")}>
              Показать всех
            </button>
          </div>
        )}

        {filtered.length > 6 && (
          <div className="doctors__more">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? "Свернуть список" : `Показать всех специалистов (${filtered.length})`}
              <Icon name={expanded ? "arrowUp" : "arrowDown"} size={17} />
            </button>
          </div>
        )}
      </div>

      {selected && (
        <DoctorModal doctor={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
