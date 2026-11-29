import { callRavelry } from './ravelryApi';

type CurrentUserResponse = { user: { username: string } };

export async function findRavelryUsername() {
  const { user } = await callRavelry<CurrentUserResponse>('/current_user.json');
  return user.username;
}
