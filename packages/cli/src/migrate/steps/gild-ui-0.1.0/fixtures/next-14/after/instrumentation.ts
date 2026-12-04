import { setup } from './app/setup'

export async function register() {
  setup()
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    console.log('The server started.')
  }
}
