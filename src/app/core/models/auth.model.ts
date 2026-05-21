export interface ILogin {
  mobile: string;
  password: string;
}

export interface ILoginRes {
  message: string;
  token: string;
}

export interface ITokenDecoded {
  id: string;
  role: string;
  name: string;
  email: string;
  mobile: string;
  iat: number; // intialized at
  exp: number; // expired at
}

export interface IRegister {
  name: string;
  mobile: string;
  password: string;
  email?: string;
  gender: 'male' | 'female';
}

export interface IRegisterRes {
  message: string;
  token: string;
}
