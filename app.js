const express = require('express');
const {MongoClient, ObjectId} = require('mongodb');
const app = express();
const port = 3001;

//Middleware
app.use(express.json());

//Conexión a la Base de Datos
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
let db;

async function connectDB(){
    try{
        await client.connect();
        db = client.db('ecommerce-isil');
        console.log("La conexion a la BD fue exitosa");
    }catch(error){
        console.error("Ufff..., ha ocurrido un error", error);
    }
}

//Invocando a la función
connectDB();
//Creando nuevas rutas
app.post('/productos', async (req, res) => {
    try{
        const {name, price, stock, category, image} = req.body;
        const result = await db.collection('productos').insertOne({name, price, stock, category, image});
        res.status(201).json({id: result.insertedId});
        console.log("Producto creado con éxito");
        console.log({id: result.insertedId});
    }catch(error){
        res.status(500).json({error: "Error al crear el producto"});
    }
});

//Ruta para listar los productos
app.get('/productos', async (req, res) => {
    try{
        const productos = await db.collection('productos').find().toArray();
        res.status(200).json(productos);
    }catch(error){
        res.status(500).json({error: "Error al tratar de obtener los productos"});
    }
});

//Actualizar un documento de nuestra colección
app.put('/productos/:id', async (req, res) => {
    try{
        const id = req.params.id;
        const {name, price, stock, category, image} = req.body;
        const result = await db.collection('productos').updateOne(
            {_id: new ObjectId(id)},
            //Verificar si recibe el id
            //console.log(id),
            {$set: {name,price,stock,category,image}},
            //Verificar si recibe los datos
            //console.log({id, name, price, stock, category, image})
        );

        if(result.matchedCount === 0){
            return res.status(404).json({error: "Producto no encontrado"});
        }

        res.status(200).json({message: "Producto actualizado"});
    }catch(error){
        res.status(500).json({error: "Error al tratar de actualizar el producto"});
    }
});

//Ruta para eliminar documentos
app.delete('/productos/:id', async (req, res) => {
    try{
        const id = req.params.id;
        const result = await db.collection('productos').deleteOne(
            {
                _id: new ObjectId(id)

            }
        );
        if(result.deletedCount === 0){
            return res.status(404).json({message: "Producto no borrado"});
        }
            
        res.status(200).json({message: "Producto eliminado"});
    }catch(error){
        res.status(500).json({error: "Error al tratar de eliminar el producto"});
    }
});

//Ruta para ver detalles de un solo producto
app.get('/productos/:id', async (req, res) => {
    try{
        const id = req.params.id;
        const result = await db.collection('productos').findOne(
            {_id: new ObjectId(id)}
        );

        if(!result){
            return res.status(404).json({error: "Producto no encontrado"});
        }

        res.status(200).json(result);
    }catch(error){
        res.status(500).json({error: "Error al tratar de actualizar el producto"});
    }
});

app.listen(port, () => console.log(`Servidor corriendo en el puerto ${port}`));