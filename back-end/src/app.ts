import express from "express";
import PlayerRoutes from "./routes/player"
import AuthorRoute from "./routes/author"
import AdminRoute from "./routes/admin"
import cors from 'cors';
const app = express();
const port = 4545;

app.use(express.json());
app.use(cors());
app.use("/v1/author", AuthorRoute)
app.use("/v1/player", PlayerRoutes)
app.use("/v1/admin", AdminRoute)

app.listen(port, () => {
    console.log("Le serveur à démarrer avec succès !");
})