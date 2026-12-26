import Link from "next/link";
import type { ReactNode } from "react";

import { services } from "@/lib/services";
import { clientGroups, company, fullAddress, offices, phoneHref } from "@/lib/site";

import styles from "./frequent-questions.module.css";

type FrequentQuestion = Readonly<{ question: string; answer: ReactNode }>;

// TODO: replace it with the answer of the client. Then the questions can have their JSON-LD.
const pendingAnswer = <p><span className="pending">[PENDIENTE]</span></p>;

// The answers only use facts that are already in other parts of the website.
const questions: readonly FrequentQuestion[] = [
  {
    question: "¿Dónde están sus oficinas?",
    answer: (
      <ul>
        {offices.map((office) => (
          <li key={office.id}>
            {office.name} ({office.role.toLowerCase()}): {fullAddress(office)}.
          </li>
        ))}
      </ul>
    ),
  },
  {
    question: "¿A quién asesoran?",
    answer: (
      <ul>
        {clientGroups.map(({ name }) => <li key={name}>{name}</li>)}
      </ul>
    ),
  },
  {
    question: "¿Qué servicios tienen un coste adicional?",
    answer: (
      <ul>
        {services.flatMap(({ slug, name, extraCost = [] }) =>
          extraCost.map((item) => <li key={`${slug}-${item}`}>{name}: {item}.</li>),
        )}
      </ul>
    ),
  },
  {
    question: "¿Tramitan subvenciones?",
    answer: (
      <p>
        Sí. Le asesoramos sobre qué subvenciones solicitar y nos encargamos de tramitar
        las solicitudes ante los organismos correspondientes.
      </p>
    ),
  },
  {
    question: "¿Me representan ante la Inspección?",
    answer: (
      <p>
        Sí. Nos ocupamos de los trámites con la Hacienda estatal, autonómica y local, y
        le representamos ante la Inspección.
      </p>
    ),
  },
  {
    question: "¿Cómo puedo contactar?",
    answer: (
      <ul>
        <li>Con el <Link href="/contacto">formulario de contacto</Link>.</li>
        <li>Por correo: <a href={`mailto:${company.email}`}>{company.email}</a>.</li>
        {offices.map(({ id, name, phone }) => (
          <li key={id}>Por teléfono, {name}: <a href={phoneHref(phone)}>{phone}</a>.</li>
        ))}
      </ul>
    ),
  },
  { question: "¿Cuál es el horario de atención?", answer: pendingAnswer },
  {
    question: "¿Qué precio o condiciones tiene la primera consulta?",
    answer: pendingAnswer,
  },
];

export function FrequentQuestions() {
  return (
    <div>
      {questions.map(({ question, answer }) => (
        <details key={question} className={styles.item}>
          <summary className={styles.question}>
            <h3>{question}</h3>
          </summary>
          <div className={styles.answer}>{answer}</div>
        </details>
      ))}
    </div>
  );
}
