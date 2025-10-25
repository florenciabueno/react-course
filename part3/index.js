const express = require('express');
const morgan = require('morgan');

const app = express();

app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :body')
);

app.use(express.json());

morgan.token('body', (req) => {
  return req.method === 'POST' ? JSON.stringify(req.body) : '';
});

let persons = [
  { id: 1, name: "Arto Hellas", number: "040-123456" },
  { id: 2, name: "Ada Lovelace", number: "39-44-5323523" },
  { id: 3, name: "Dan Abramov", number: "12-43-234345" },
  { id: 4, name: "Mary Poppendieck", number: "39-23-6423122" }
];

const generateId = () => {
  const maxId = persons.length > 0 ? Math.max(...persons.map(p => p.id)) : 0;
  return maxId + 1;
};

// 3.1 GET /api/persons -> devuelve la lista completa
app.get('/api/persons', (req, res) => {
  res.json(persons);
});

// 3.2 GET /info -> muestra cuántas personas y la fecha/hora actual
app.get('/info', (req, res) => {
  const count = persons.length;
  const now = new Date();
  res.send(`<p>Phonebook has info for ${count} people</p><p>${now}</p>`);
});

// 3.3 GET /api/persons/:id -> devuelve una persona por id
app.get('/api/persons/:id', (req, res) => {
  const id = Number(req.params.id);
  const person = persons.find(p => p.id === id);

  if (person) {
    res.json(person);
  } else {
    res.status(404).end();
  }
});

// 3.4 DELETE /api/persons/:id -> elimina una persona
app.delete('/api/persons/:id', (req, res) => {
  const id = Number(req.params.id);
  const initialLength = persons.length;
  persons = persons.filter(p => p.id !== id);

  if (persons.length === initialLength) {
    // no se eliminó nada (id no encontrado) -> aún devolvemos 204 por el enunciado del curso
    return res.status(204).end();
  }

  res.status(204).end(); // éxito, sin contenido
});

// 3.5 / 3.6 POST /api/persons -> añade nueva persona con validaciones
app.post('/api/persons', (req, res) => {
  const body = req.body;

  // validaciones básicas
  if (!body.name) {
    return res.status(400).json({ error: 'name missing' });
  }

  if (!body.number) {
    return res.status(400).json({ error: 'number missing' });
  }

  // nombre único
  const existing = persons.find(p => p.name === body.name);
  if (existing) {
    return res.status(400).json({ error: 'name must be unique' });
  }

  const person = {
    id: generateId(), // ver función arriba
    name: body.name,
    number: body.number
  };

  persons = persons.concat(person);

  res.status(201).json(person); // creado
});

// middleware de manejo de rutas no encontradas (opcional, buena práctica)
app.use((req, res) => {
  res.status(404).send({ error: 'unknown endpoint' });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
