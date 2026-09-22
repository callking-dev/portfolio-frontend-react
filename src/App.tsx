import { useMemo, useState } from 'react'
import './App.css'

type Project = {
  title: string
  type: string
  description: string
  stack: string[]
  status: string
  accent: string
}

const projects: Project[] = [
  {
    title: 'Tasks API',
    type: 'Backend',
    description: 'REST API with validation, tests and interactive docs.',
    stack: ['FastAPI', 'Python', 'pytest'],
    status: 'Live build',
    accent: 'coral',
  },
  {
    title: 'Signal dashboard',
    type: 'Frontend',
    description: 'A focused workspace for turning product data into decisions.',
    stack: ['React', 'TypeScript', 'Vite'],
    status: 'In progress',
    accent: 'blue',
  },
  {
    title: 'Northwind orders',
    type: 'Fullstack',
    description: 'Order operations with secure access and a clean workflow.',
    stack: ['.NET', 'C#', 'Postgres'],
    status: 'Planned',
    accent: 'yellow',
  },
]

function App() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [task, setTask] = useState('')
  const [tasks, setTasks] = useState(['Document API contract', 'Add auth middleware'])

  const visibleProjects = useMemo(
    () => activeFilter === 'All' ? projects : projects.filter((project) => project.type === activeFilter),
    [activeFilter],
  )

  const addTask = () => {
    if (!task.trim()) return
    setTasks((current) => [task.trim(), ...current])
    setTask('')
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">K</span><span>workspace</span></div>
        <nav aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><span>01</span> Overview</a>
          <a className="nav-link" href="#projects"><span>02</span> Projects</a>
          <a className="nav-link" href="#activity"><span>03</span> Activity</a>
        </nav>
        <div className="sidebar-footer"><span className="status-dot" /> Available for work<br /><small>Updated just now</small></div>
      </aside>

      <section className="content">
        <header className="topbar"><span className="breadcrumb">PORTFOLIO / OVERVIEW</span><button className="profile" aria-label="Open profile">CS <span>callking soluciones</span> <b>+</b></button></header>

        <section className="intro" id="overview">
          <div><p className="eyebrow">Developer portfolio <span>2026</span></p><h1>Build things<br /><em>that matter.</em></h1><p className="intro-copy">A living collection of APIs, interfaces and systems built with curiosity, care and a bias for shipping.</p></div>
          <div className="intro-note"><span className="note-line" />Currently exploring<br /><strong>distributed systems</strong><br />and product craft.</div>
        </section>

        <section className="metrics" aria-label="Portfolio metrics">
          <div><strong>03</strong><span>Active projects</span></div><div><strong>06</strong><span>Core technologies</span></div><div><strong>100%</strong><span>Curiosity</span></div>
        </section>

        <section className="projects-section" id="projects">
          <div className="section-heading"><div><p className="eyebrow">Selected work</p><h2>Projects in the lab</h2></div><div className="filters">{['All', 'Frontend', 'Backend', 'Fullstack'].map((filter) => <button className={activeFilter === filter ? 'filter active' : 'filter'} key={filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div></div>
          <div className="project-grid">{visibleProjects.map((project, index) => <article className={`project-card ${project.accent}`} key={project.title}><div className="card-top"><span>0{index + 1}</span><span className="project-status">{project.status}</span></div><div className="project-symbol">{project.type === 'Frontend' ? '</>' : project.type === 'Backend' ? '{ }' : '++'}</div><p className="card-type">{project.type}</p><h3>{project.title}</h3><p className="card-description">{project.description}</p><div className="stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div><button className="arrow-button" aria-label={`Open ${project.title}`}>-&gt;</button></article>)}</div>
        </section>

        <section className="activity" id="activity"><div><p className="eyebrow">Next up</p><h2>Small steps,<br /><em>steady progress.</em></h2><p className="activity-copy">The best work is a sequence of useful, visible increments.</p></div><div className="task-panel"><div className="task-header"><span>BUILD QUEUE</span><span>{tasks.length} items</span></div>{tasks.map((item) => <label className="task" key={item}><input type="checkbox" /><span>{item}</span></label>)}<div className="add-task"><input value={task} onChange={(event) => setTask(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && addTask()} placeholder="Add a task..." aria-label="Add a task" /><button onClick={addTask} aria-label="Add task">+</button></div></div></section>
        <footer><span>Made with React, TypeScript and intent.</span><a href="https://github.com/callking-dev" target="_blank" rel="noreferrer">GitHub -&gt;</a></footer>
      </section>
    </main>
  )
}

export default App
