
import express from "express";

const app = express();

const PORT = 3000;

// Endpoint principal
app.get("/", (req, res) => {
    res.send("Hola Mundo");
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
