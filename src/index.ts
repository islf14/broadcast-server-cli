import { Server } from 'socket.io'
import 'dotenv/config'
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData
} from './types.js'

const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>()

const port = Number(process.env.PORT) ?? 3000
console.log(`Broadcast Server listening in port ${port}`)
let listUsers: string[] = new Array()

io.on('connection', (socket) => {
  //

  socket.on('disconnect', () => {
    console.log('/disconnect', socket.handshake.auth.username)
    logout()
  })

  socket.on('user:logout', () => {
    console.log('/logout', socket.handshake.auth.username)
    logout()
  })

  function logout() {
    const UserIndex = listUsers.findIndex(
      (name) => name === socket.handshake.auth.username
    )
    if (UserIndex !== -1) {
      listUsers.splice(UserIndex, 1)
    }
    socket.broadcast.emit('server:user_dis', socket.handshake.auth.username)
  }

  //

  socket.on('user:login', (user) => {
    const inc = listUsers.includes(user)
    if (inc) {
      console.log('/error login :', user)
      socket.emit('server:error_login')
    } else {
      // login ok
      console.log('/login:', user)
      listUsers.push(user)
      socket.handshake.auth.username = user
      socket.emit('server:login_ok')
      socket.broadcast.emit('server:user_con', user)
    }
  })

  //

  socket.on('user:message', (msg) => {
    socket.broadcast.emit('server:message', socket.handshake.auth.username, msg)
  })

  //

  socket.on('user:list', () => {
    socket.emit('server:list', listUsers)
  })

  //
})

io.listen(port)
