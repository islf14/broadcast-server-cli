import { io, Socket } from 'socket.io-client'
import repl from 'node:repl'
import 'dotenv/config'
import type {
  Auth,
  ClientToServerEvents,
  ServerToClientEvents
} from './types.js'

const socket: Socket<ServerToClientEvents, ClientToServerEvents> & {
  auth: Auth
} = io(`http://localhost:${Number(process.env.PORT) ?? 3000}`, {
  auth: {
    username: ''
  }
}) as Socket<ServerToClientEvents, ClientToServerEvents> & { auth: Auth }

let globalText = ''

socket.on('connect', () => {
  const welcome = `Welcome to Broadcast Server.
  
  Commands:
  .users     List the active users in the chat. 
  .exit      End the connection.
  .reboot    Ent the session.
  `

  console.log(welcome)

  const replServer = repl.start({
    prompt: 'Your Name: ',
    eval: clientEval
  })

  //

  socket.on('server:login_ok', () => {
    socket.auth.username = globalText
    promptNotify()
    console.log('login ok\n')
    promptUser()
  })

  socket.on('server:error_login', () => {
    promptNotify()
    console.log('Error, try another name\n')
    promptName()
  })

  socket.on('server:message', (user, msg) => {
    if (socket.auth.username) {
      promptChat()
      console.log(user + ': ' + msg)
      promptUser()
    }
  })

  socket.on('server:user_con', (user) => {
    if (socket.auth.username) {
      promptNotify()
      console.log(user + ' connected')
      promptUser()
    }
  })

  socket.on('server:user_dis', (user) => {
    if (socket.auth.username) {
      promptNotify()
      console.log(user + ' left')
      promptUser()
    }
  })

  socket.on('server:list', (users) => {
    if (socket.auth.username) {
      promptChat()
      console.log('\nActive users:')
      users.forEach((element: string) => {
        console.log(' * ' + element)
      })
      console.log('')
      promptUser()
    }
  })

  //

  function promptNotify() {
    replServer.setPrompt('- ')
    replServer.displayPrompt()
  }

  function promptName() {
    replServer.setPrompt('Your Name: ')
    replServer.displayPrompt()
  }

  function promptChat() {
    replServer.setPrompt('     ')
    replServer.displayPrompt()
  }

  function promptUser() {
    replServer.setPrompt(`     ${socket.auth.username}: `)
    replServer.displayPrompt()
  }

  //

  replServer.defineCommand('users', {
    help: 'List active users in this chat',
    action() {
      socket.emit('user:list')
      this.displayPrompt()
    }
  })

  replServer.defineCommand('reboot', {
    help: 'Restart chat',
    action() {
      if (socket.auth.username) {
        console.log('')
        this.clearBufferedCommand()
        this.setPrompt('Your Name: ')
        socket.auth.username = ''
        globalText = ''
        socket.emit('user:logout')
      }
      this.displayPrompt()
    }
  })

  replServer.defineCommand('exit', {
    help: 'Exit chat',
    action() {
      process.exit(0)
    }
  })

  replServer.on('exit', () => {
    process.exit(0)
  })

  function clientEval(msg: string): void {
    const text = msg.trim()
    if (text) {
      if (socket.auth.username !== '') {
        socket.emit('user:message', text)
      } else {
        globalText = text
        socket.emit('user:login', text)
      }
    } else {
      console.log('please, enter a text')
    }
    replServer.displayPrompt()
  }
  //
})

socket.on('disconnect', () => {
  console.log('logout ' + socket.id)
  process.exit(0)
})
