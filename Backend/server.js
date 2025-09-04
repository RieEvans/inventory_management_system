
const environment  = process.env.NODE_ENV || 'development'
const express      = require('express')
const helmet       = require('helmet')
const cors         = require('cors')
const path         = require('path')
const indexRoutes  = require('./routes/index')
const database     = require('./helpers/database')

const app  = express()
const PORT = process.env.PORT || 5566

app.use(cors())
app.use(helmet())
app.use(express.json({ limit: '500mb' }))
app.use(express.urlencoded({ extended: true, limit: '500mb' }))

if (environment === 'production') app.set('trust proxy', 1)

app.use(express.static(path.join(__dirname, '../Frontend')));

app.use(database)  
indexRoutes(app)

const server = app.listen(PORT, () =>
  console.log(`🚀  Server running at http://localhost:${PORT}`)
)

server.setTimeout(1000 * 10 * 60)  
