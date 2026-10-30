// app/users/data.ts

type User = {
  id: string
  name: string
  job: string
  bio: string
  portfolios: {
    id: string
    title: string
  }[]
}

export const users: User[] = [
  {
    id: "1",
    name: "Aurélie Jolivet",
    job: "SOC Analyst",
    bio: "I’m a SOC analyst focused on monitoring security alerts, investigating threats, and helping protect systems from cyberattacks.",
    portfolios: [
      { id: "aurelie-1", title: "Mes projets ECE" },
      { id: "aurelie-2", title: "Mes projets étudiants" },
    ],
  },
  {
    id: "2",
    name: "Gaétane Bach",
    job: "Designer",
    bio: "I’m a fashion designer creating clothing and collections for brands. ",
    portfolios: [
      { id: "gaetane-1", title: "Fall 2027 Schiaparelli" },
    ],
  },
  {
    id: "3",
    name: "Raphaël Perroy",
    job: "Dev Web",
    bio: "I’m a web developer building modern, responsive websites and applications.",
    portfolios: [ 
        { id: "raphael-1", title: "My Website" },
      { id: "raphael-2", title: "Cybersecurity project" },],
  },
]
