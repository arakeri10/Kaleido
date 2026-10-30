// app/users/data.ts

type User = {
  id: string
  name: string
  job: string
  bio: string
  portfolios: {
    id: string
    title: string
    // id from app/themes/data.ts
    theme: string
    likes: number
  }[]
}

export const users: User[] = [
  {
    id: "1",
    name: "Aurélie Jolivet",
    job: "SOC Analyst",
    bio: "I’m a SOC analyst focused on monitoring security alerts, investigating threats, and helping protect systems from cyberattacks.",
    portfolios: [
      { id: "aurelie-1", title: "Mes projets ECE", theme: "tech", likes: 128 },
      { id: "aurelie-2", title: "Mes projets étudiants", theme: "tech", likes: 34 },
    ],
  },
  {
    id: "2",
    name: "Gaétane Bach",
    job: "Designer",
    bio: "I’m a fashion designer creating clothing and collections for brands. ",
    portfolios: [
      { id: "gaetane-1", title: "Fall 2027 Schiaparelli", theme: "fashion", likes: 342 },
    ],
  },
  {
    id: "3",
    name: "Raphaël Perroy",
    job: "Dev Web",
    bio: "I’m a web developer building modern, responsive websites and applications.",
    portfolios: [ 
        { id: "raphael-1", title: "My Website", theme: "design", likes: 215 },
      { id: "raphael-2", title: "Cybersecurity project", theme: "tech", likes: 97 },],
  },
]
