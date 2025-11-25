import React, { useState, useMemo } from "react";

// SISTEMA 100% OFFLINE (sin dependencias externas). Todo en memoria (useState).
// Competencias oficiales MINERD (Matemáticas)
const DEFAULT_COMPETENCIES = [
  "Razona y argumenta",
  "Comunica",
  "Modela y representa",
  "Conecta",
  "Resuelve problemas",
  "Utiliza herramientas tecnológicas",
];

const SCALE = ["Inicio", "En desarrollo", "Logrado", "Sobresaliente"]; // 0..3
const SCALE_VALUE = { Inicio: 1, "En desarrollo": 2, Logrado: 3, Sobresaliente: 4 };

function initGrades(periods, comps) {
  const g = {};
  for (let p = 0; p < periods; p++) g[p] = {};
  return g;
}

function defaultWeights(n) {
  return Array.from({ length: n }, () => 1);
}

function sampleStudents() {
  return [
    {
      id: "s1",
      name: "Juan Perez",
      grades: initGrades(4, DEFAULT_COMPETENCIES.length),
      attendance: [],
    },
    {
      id: "s2",
      name: "María López",
      grades: initGrades(4, DEFAULT_COMPETENCIES.length),
      attendance: [],
    },
  ];
}

// Simple SVG sparkline / progress chart (no libs)
function Sparkline({ values = [], width = 300, height = 60 }) {
  if (!values || values.length === 0) return <div style={{ fontSize: 12, color: '#666' }}>Sin datos</div>;
  const max = 4;
  const min = 1;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * width;
    const y = height - ((v - min) / (max - min)) * height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <polyline points={points} fill="none" stroke="#2a6fdb" strokeWidth={2} />
      {values.map((v, i) => {
        const x = (i / (values.length - 1 || 1)) * width;
        const y = height - ((v - min) / (max - min)) * height;
        return <circle key={i} cx={x} cy={y} r={3} fill="#2a6fdb" />;
      })}
    </svg>
  );
}

function AddStudentForm({ onAdd }) {
  const [name, setName] = useState('');
  return (
    <div style={{ marginBottom: 10 }}>
      <input placeholder="Nombre del estudiante" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 6, width: '100%', boxSizing: 'border-box' }} />
      <button onClick={() => { if(!name.trim()) return alert('Ingresa un nombre'); onAdd(name.trim()); setName(''); }} style={{ marginTop: 6, padding: '6px 10px' }}>Agregar</button>
    </div>
  );
}

function StudentDetail({ student, competencies, periods, onSetGrade, onToggleAttendance, attendancePercent, periodNumericAverage, finalNumericForYear, finalLabelForYear }) {
  return (
    <div>
      <h3 style={{ marginTop: 0 }}>{student.name}</h3>
      <div style={{ fontSize: 13, marginBottom: 8 }}>Asistencia: {attendancePercent}% — Final: {finalLabelForYear()}</div>

      <div>
        {[...Array(periods)].map((_, p) => (
          <div key={p} style={{ borderTop: '1px solid #eee', paddingTop: 8, marginTop: 8 }}>
            <strong>Periodo {p + 1}</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 8, marginTop: 6 }}>
              <div>
                {competencies.map((c, ci) => (
                  <div key={ci} style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                    <div style={{ flex: 1 }}>{c}</div>
                    <select value={student.grades[p][ci] || ''} onChange={(e) => onSetGrade(student.id, p, ci, e.target.value)}>
                      <option value="">-</option>
                      {SCALE.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ marginBottom: 6 }}>Promedio numérico: {periodNumericAverage(p) ? (Math.round(periodNumericAverage(p) * 100) / 100) : '-'}</div>
                <div style={{ marginBottom: 6 }}>Etiqueta: {periodNumericAverage(p) ? (periodNumericAverage(p) < 1.5 ? 'Inicio' : periodNumericAverage(p) < 2.5 ? 'En desarrollo' : periodNumericAverage(p) < 3.5 ? 'Logrado' : 'Sobresaliente') : '-'}</div>
                <div>
                  <strong>Asistencia</strong>
                  <div style={{ marginTop: 6 }}>
                    <input type="date" id={`att-${student.id}-${p}`} onChange={(e) => onToggleAttendance(student.id, e.target.value)} />
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>Usa el calendario para registrar asistencia diaria. Haz click varias veces para alternar.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <strong>Progreso (serie simple):</strong>
        <div style={{ marginTop: 8 }}>
          <Sparkline values={Array.from({ length: periods }, (_, p) => periodNumericAverage(p) || 1)} width={280} height={60} />
        </div>
      </div>
    </div>
  );
}

export default function CompetencyGradingApp() {
  const [students, setStudents] = useState(sampleStudents());
  const [competencies, setCompetencies] = useState(DEFAULT_COMPETENCIES);
  const [weights, setWeights] = useState(defaultWeights(DEFAULT_COMPETENCIES.length));
  const [periods] = useState(4);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Attendance policy configurable
  const [attendanceThreshold, setAttendanceThreshold] = useState(75); // percent
  const [attendancePenaltyPoints, setAttendancePenaltyPoints] = useState(0.5); // numeric points

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || null;

  function addStudent(name) {
    const newStudent = {
      id: Date.now().toString(),
      name: name || `Estudiante ${students.length + 1}`,
      grades: initGrades(periods, competencies.length),
      attendance: [],
    };
    setStudents((prev) => [...prev, newStudent]);
  }

  function editStudentName(id, newName) {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, name: newName } : s)));
  }

  function removeStudent(id) {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (selectedStudentId === id) setSelectedStudentId(null);
  }

  function setGrade(studentId, periodIdx, compIdx, scaleLabel) {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const newGrades = { ...s.grades };
        if (!newGrades[periodIdx]) newGrades[periodIdx] = {};
        newGrades[periodIdx][compIdx] = scaleLabel;
        return { ...s, grades: newGrades };
      })
    );
  }

  function toggleAttendance(studentId, dateStr) {
    if (!dateStr) return;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const copy = { ...s };
        const idx = copy.attendance.findIndex((a) => a.date === dateStr);
        if (idx >= 0) {
          copy.attendance[idx].present = !copy.attendance[idx].present;
        } else {
          copy.attendance.push({ date: dateStr, present: true });
        }
        return copy;
      })
    );
  }

  function bulkSetAttendance(dateStr, presentForStudentIds) {
    setStudents((prev) =>
      prev.map((s) => {
        const idx = presentForStudentIds.includes(s.id);
        const copy = { ...s };
        const aidx = copy.attendance.findIndex((a) => a.date === dateStr);
        if (aidx >= 0) copy.attendance[aidx].present = idx;
        else copy.attendance.push({ date: dateStr, present: idx });
        return copy;
      })
    );
  }

  function periodNumericAverage(student, periodIdx) {
    const g = student.grades[periodIdx] || {};
    if (Object.keys(g).length === 0) return null;
    let total = 0;
    let weightSum = 0;
    for (let i = 0; i < competencies.length; i++) {
      const label = g[i];
      if (!label) continue;
      const val = SCALE_VALUE[label] || 0;
      const w = weights[i] || 1;
      total += val * w;
      weightSum += w;
    }
    return weightSum === 0 ? null : total / weightSum;
  }

  function periodLabelFromNumeric(num) {
    if (num === null || num === undefined) return "-";
    if (num < 1.5) return "Inicio";
    if (num < 2.5) return "En desarrollo";
    if (num < 3.5) return "Logrado";
    return "Sobresaliente";
  }

  function attendancePercent(student) {
    if (!student.attendance || student.attendance.length === 0) return 100;
    const total = student.attendance.length;
    const presents = student.attendance.filter((a) => a.present).length;
    return Math.round((presents / total) * 100);
  }

  function finalNumericForYear(student) {
    const perNums = [];
    for (let p = 0; p < periods; p++) {
      const n = periodNumericAverage(student, p);
      if (n !== null && n !== undefined) perNums.push(n);
    }
    if (perNums.length === 0) return null;
    let avg = perNums.reduce((a, b) => a + b, 0) / perNums.length;
    const attPerc = attendancePercent(student);
    if (attPerc < attendanceThreshold) {
      avg = Math.max(1, avg - attendancePenaltyPoints);
    }
    return avg;
  }

  function finalLabelForYear(student) {
    const n = finalNumericForYear(student);
    return n === null ? "-" : periodLabelFromNumeric(n);
  }

  function exportJSON() {
    const payload = { students, competencies, weights, periods };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
    const dlAnchor = document.createElement("a");
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `calificaciones_${new Date().toISOString()}.json`);
    dlAnchor.click();
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const obj = JSON.parse(e.target.result);
        if (obj.students) setStudents(obj.students);
        if (obj.competencies) setCompetencies(obj.competencies);
        if (obj.weights) setWeights(obj.weights);
      } catch (err) {
        alert('JSON inválido: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  const groupProgressData = useMemo(() => {
    const data = [];
    for (let p = 0; p < periods; p++) {
      const row = { period: `P${p + 1}` };
      competencies.forEach((c, ci) => {
        let total = 0;
        let cnt = 0;
        students.forEach((s) => {
          const g = s.grades[p] || {};
          const label = g[ci];
          if (!label) return;
          total += SCALE_VALUE[label] || 0;
          cnt++;
        });
        row[c] = cnt === 0 ? null : Math.round((total / cnt) * 100) / 25;
      });
      data.push(row);
    }
    return data;
  }, [students, competencies, periods]);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: 12, maxWidth: 1100, margin: '0 auto' }}>
      <header>
        <h1 style={{ margin: 0 }}>Sistema OFFLINE de Calificación por Competencias — Matemáticas (MINERD)</h1>
        <p style={{ marginTop: 6, color: '#555' }}>100% offline — Todo en memoria. Puede exportar/importar JSON para guardar datos localmente.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 380px', gap: 12, marginTop: 12 }}>
        <div style={{ padding: 10, border: '1px solid #ddd', borderRadius: 6 }}>
          <h3>Control</h3>
          <AddStudentForm onAdd={(name) => addStudent(name)} />

          <div style={{ marginTop: 8 }}>
            <div>Política de asistencia</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
              <label>Umbral (%)</label>
              <input type="number" value={attendanceThreshold} onChange={(e) => setAttendanceThreshold(Number(e.target.value))} style={{ width: 70 }} />
              <label>Penalidad (puntos)</label>
              <input type="number" step="0.1" value={attendancePenaltyPoints} onChange={(e) => setAttendancePenaltyPoints(Number(e.target.value))} style={{ width: 70 }} />
            </div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 6 }}>Si la asistencia es menor que el umbral, se resta la penalidad del promedio anual.</div>
          </div>

          <div style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={exportJSON} style={{ padding: '6px 8px' }}>Exportar JSON</button>
              <label style={{ padding: '6px 8px', border: '1px solid #ccc', cursor: 'pointer' }}>
                Importar
                <input type="file" accept="application/json" onChange={(e) => importJSON(e.target.files[0])} style={{ display: 'none' }} />
              </label>
            </div>
            <div style={{ marginTop: 8 }}>
              <button onClick={() => window.print()} style={{ padding: '6px 8px' }}>Imprimir</button>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <h4>Competencias y ponderación</h4>
            {competencies.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <div style={{ flex: 1 }}>{c}</div>
                <input type="number" value={weights[i]} min={0} step={0.1} onChange={(e) => setWeights((w) => { const nw = [...w]; nw[i] = Number(e.target.value); return nw; })} style={{ width: 70 }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: 10, border: '1px solid #ddd', borderRadius: 6, overflow: 'auto', maxHeight: '75vh' }}>
          <h3 style={{ marginTop: 0 }}>Lista de Estudiantes ({students.length})</h3>
          {students.map((s) => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: '600' }}>{s.name}</div>
                <div style={{ fontSize: 12, color: '#666' }}>Asistencia: {attendancePercent(s)}% — Final: {finalLabelForYear(s)}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setSelectedStudentId(s.id)} style={{ padding: '6px 8px' }}>Ver</button>
                <button onClick={() => { const n = prompt('Nuevo nombre', s.name); if (n) editStudentName(s.id, n); }} style={{ padding: '6px 8px' }}>Editar</button>
                <button onClick={() => { if (confirm('Eliminar estudiante?')) removeStudent(s.id); }} style={{ padding: '6px 8px' }}>Eliminar</button>
              </div>
            </div>
          ))}

          <div style={{ marginTop: 12 }}>
            <h4>Progreso del grupo (promedios por período)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 8 }}>
              {groupProgressData.map((row, idx) => (
                <div key={idx} style={{ padding: 8, border: '1px solid #eee', borderRadius: 4 }}>
                  <div style={{ fontWeight: 600 }}>{row.period}</div>
                  {competencies.map((c, ci) => (
                    <div key={ci} style={{ fontSize: 12, marginTop: 4 }}>{c}: {row[c] ? (Math.round(row[c] * 100) / 100) : '-'}</div>
                  ))}
                </div>
              ))}
            </div>

            <div style={{ marginTop: 12 }}>
              <h4>Gráfica simple por competencia</h4>
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                {competencies.map((c, ci) => (
                  <div key={ci} style={{ minWidth: 140, padding: 8, border: '1px solid #eee', borderRadius: 4 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{c}</div>
                    <div style={{ marginTop: 6 }}>
                      <Sparkline values={Array.from({ length: periods }, (_, p) => {
                        const g = students.reduce((acc, s) => {
                          const lab = (s.grades[p] || {})[ci];
                          if (lab) acc.push(SCALE_VALUE[lab]);
                          return acc;
                        }, []);
                        if (g.length === 0) return 1;
                        return g.reduce((a, b) => a + b, 0) / g.length;
                      })} width={120} height={60} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: 10, border: '1px solid #ddd', borderRadius: 6 }}>
          {selectedStudent ? (
            <StudentDetail
              student={selectedStudent}
              competencies={competencies}
              periods={periods}
              onSetGrade={setGrade}
              onToggleAttendance={toggleAttendance}
              attendancePercent={attendancePercent(selectedStudent)}
              periodNumericAverage={(p) => periodNumericAverage(selectedStudent, p)}
              finalNumericForYear={() => finalNumericForYear(selectedStudent)}
              finalLabelForYear={() => finalLabelForYear(selectedStudent)}
            />
          ) : (
            <div>Selecciona un estudiante para ver y editar sus calificaciones, asistencia y progreso.</div>
          )}

          <div style={{ marginTop: 12 }}>
            <h4>Exportar reportes</h4>
            <div style={{ fontSize: 13, marginTop: 6 }}>Puedes exportar todos los datos a JSON y guardarlos localmente en tu equipo (esto mantiene la app 100% offline).</div>
          </div>
        </div>
      </div>

      <footer style={{ marginTop: 12, fontSize: 12, color: '#666' }}>
        <div>Notas: Este prototipo está diseñado para funcionar totalmente offline (sin bibliotecas externas). Para guardar datos de forma persistente entre sesiones, usa "Exportar JSON" y luego "Importar" cuando sea necesario.</div>
      </footer>
    </div>
  );
}
