/* eslint-disable */
import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ChangePasswordBody,
  ChangePasswordResponse,
  CsrfTokenResponse,
  DeleteAccountByOtp,
  DeleteAccountByOtp200,
  DeleteAccountOtpRequest,
  EmailChangeConfirmBody,
  EmailChangeConfirmResponse,
  EmailChangeRequestBody,
  EmailChangeRequestResponse,
  ErrorResponse,
  ForgotPasswordSendOtpBody,
  ListSessionsParams,
  LoginMobileResponse,
  Logout200,
  LogoutAll200,
  LogoutAllBody,
  MobileLoginBody,
  PasswordResetBody,
  PasswordResetRequestResponse,
  PasswordResetSubmitResponse,
  ProfileResponse,
  ProfileUpdateBody,
  ProfileUpdateResponse,
  RefreshTokenBody,
  RefreshTokenResponse,
  RegisterBody,
  RegisterResponse,
  ResendVerificationBody,
  ResendVerificationResponse,
  RevokeSessionResponse,
  SendConfirmOtpResponse,
  SessionListResponse,
  VerifyEmailBody,
  VerifyEmailResponse,
  WebLoginBody,
  WebLoginResponse,
  ZaloLoginBody,
  ZaloLoginResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary User registration
 */
export const register = (
    registerBody: RegisterBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RegisterResponse>(
      {url: `/api/v1/auth/register`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: registerBody, signal
    },
      );
    }
  


export const getRegisterMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,{data: RegisterBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,{data: RegisterBody}, TContext> => {

const mutationKey = ['register'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof register>>, {data: RegisterBody}> = (props) => {
          const {data} = props ?? {};

          return  register(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RegisterMutationResult = NonNullable<Awaited<ReturnType<typeof register>>>
    export type RegisterMutationBody = RegisterBody
    export type RegisterMutationError = ErrorResponse

    /**
 * @summary User registration
 */
export const useRegister = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,{data: RegisterBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof register>>,
        TError,
        {data: RegisterBody},
        TContext
      > => {

      const mutationOptions = getRegisterMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Verify registration email with OTP
 */
export const verifyEmail = (
    verifyEmailBody: VerifyEmailBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<VerifyEmailResponse>(
      {url: `/api/v1/auth/verify-email`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: verifyEmailBody, signal
    },
      );
    }
  


export const getVerifyEmailMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof verifyEmail>>, TError,{data: VerifyEmailBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof verifyEmail>>, TError,{data: VerifyEmailBody}, TContext> => {

const mutationKey = ['verifyEmail'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof verifyEmail>>, {data: VerifyEmailBody}> = (props) => {
          const {data} = props ?? {};

          return  verifyEmail(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type VerifyEmailMutationResult = NonNullable<Awaited<ReturnType<typeof verifyEmail>>>
    export type VerifyEmailMutationBody = VerifyEmailBody
    export type VerifyEmailMutationError = ErrorResponse

    /**
 * @summary Verify registration email with OTP
 */
export const useVerifyEmail = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof verifyEmail>>, TError,{data: VerifyEmailBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof verifyEmail>>,
        TError,
        {data: VerifyEmailBody},
        TContext
      > => {

      const mutationOptions = getVerifyEmailMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Resend the registration email verification OTP
 */
export const resendVerification = (
    resendVerificationBody: ResendVerificationBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResendVerificationResponse>(
      {url: `/api/v1/auth/resend-verification`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: resendVerificationBody, signal
    },
      );
    }
  


export const getResendVerificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resendVerification>>, TError,{data: ResendVerificationBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof resendVerification>>, TError,{data: ResendVerificationBody}, TContext> => {

const mutationKey = ['resendVerification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof resendVerification>>, {data: ResendVerificationBody}> = (props) => {
          const {data} = props ?? {};

          return  resendVerification(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ResendVerificationMutationResult = NonNullable<Awaited<ReturnType<typeof resendVerification>>>
    export type ResendVerificationMutationBody = ResendVerificationBody
    export type ResendVerificationMutationError = ErrorResponse

    /**
 * @summary Resend the registration email verification OTP
 */
export const useResendVerification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resendVerification>>, TError,{data: ResendVerificationBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof resendVerification>>,
        TError,
        {data: ResendVerificationBody},
        TContext
      > => {

      const mutationOptions = getResendVerificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Authenticate mobile app users with exactly one of email or phone. Tokens are returned in the response body.
 * @summary Mobile login (Bearer token)
 */
export const loginMobile = (
    mobileLoginBody: MobileLoginBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<LoginMobileResponse>(
      {url: `/api/v1/auth/login/mobile`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: mobileLoginBody, signal
    },
      );
    }
  


export const getLoginMobileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginMobile>>, TError,{data: MobileLoginBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof loginMobile>>, TError,{data: MobileLoginBody}, TContext> => {

const mutationKey = ['loginMobile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof loginMobile>>, {data: MobileLoginBody}> = (props) => {
          const {data} = props ?? {};

          return  loginMobile(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type LoginMobileMutationResult = NonNullable<Awaited<ReturnType<typeof loginMobile>>>
    export type LoginMobileMutationBody = MobileLoginBody
    export type LoginMobileMutationError = ErrorResponse

    /**
 * @summary Mobile login (Bearer token)
 */
export const useLoginMobile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginMobile>>, TError,{data: MobileLoginBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof loginMobile>>,
        TError,
        {data: MobileLoginBody},
        TContext
      > => {

      const mutationOptions = getLoginMobileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Authenticate web users with HttpOnly cookies. Tokens stored in HttpOnly cookies (XSS protection).
 * @summary Web login (HttpOnly Cookie)
 */
export const loginWeb = (
    webLoginBody: WebLoginBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<WebLoginResponse>(
      {url: `/api/v1/auth/login/web`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: webLoginBody, signal
    },
      );
    }
  


export const getLoginWebMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginWeb>>, TError,{data: WebLoginBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof loginWeb>>, TError,{data: WebLoginBody}, TContext> => {

const mutationKey = ['loginWeb'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof loginWeb>>, {data: WebLoginBody}> = (props) => {
          const {data} = props ?? {};

          return  loginWeb(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type LoginWebMutationResult = NonNullable<Awaited<ReturnType<typeof loginWeb>>>
    export type LoginWebMutationBody = WebLoginBody
    export type LoginWebMutationError = ErrorResponse

    /**
 * @summary Web login (HttpOnly Cookie)
 */
export const useLoginWeb = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginWeb>>, TError,{data: WebLoginBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof loginWeb>>,
        TError,
        {data: WebLoginBody},
        TContext
      > => {

      const mutationOptions = getLoginWebMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Authenticate Zalo Mini App users via Zalo auth code or Open ID.
 * @summary Zalo Mini App login (Bearer token)
 */
export const loginZalo = (
    zaloLoginBody: ZaloLoginBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ZaloLoginResponse>(
      {url: `/api/v1/auth/login/zalo`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: zaloLoginBody, signal
    },
      );
    }
  


export const getLoginZaloMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginZalo>>, TError,{data: ZaloLoginBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof loginZalo>>, TError,{data: ZaloLoginBody}, TContext> => {

const mutationKey = ['loginZalo'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof loginZalo>>, {data: ZaloLoginBody}> = (props) => {
          const {data} = props ?? {};

          return  loginZalo(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type LoginZaloMutationResult = NonNullable<Awaited<ReturnType<typeof loginZalo>>>
    export type LoginZaloMutationBody = ZaloLoginBody
    export type LoginZaloMutationError = ErrorResponse

    /**
 * @summary Zalo Mini App login (Bearer token)
 */
export const useLoginZalo = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginZalo>>, TError,{data: ZaloLoginBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof loginZalo>>,
        TError,
        {data: ZaloLoginBody},
        TContext
      > => {

      const mutationOptions = getLoginZaloMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Get all active sessions for the authenticated user
 * @summary List active sessions
 */
export const listSessions = (
    params?: ListSessionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SessionListResponse>(
      {url: `/api/v1/auth/sessions`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListSessionsQueryKey = (params?: ListSessionsParams,) => {
    return [
    `/api/v1/auth/sessions`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListSessionsQueryOptions = <TData = Awaited<ReturnType<typeof listSessions>>, TError = ErrorResponse>(params?: ListSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListSessionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listSessions>>> = ({ signal }) => listSessions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListSessionsQueryResult = NonNullable<Awaited<ReturnType<typeof listSessions>>>
export type ListSessionsQueryError = ErrorResponse


export function useListSessions<TData = Awaited<ReturnType<typeof listSessions>>, TError = ErrorResponse>(
 params: undefined |  ListSessionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSessions>>,
          TError,
          Awaited<ReturnType<typeof listSessions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListSessions<TData = Awaited<ReturnType<typeof listSessions>>, TError = ErrorResponse>(
 params?: ListSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSessions>>,
          TError,
          Awaited<ReturnType<typeof listSessions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListSessions<TData = Awaited<ReturnType<typeof listSessions>>, TError = ErrorResponse>(
 params?: ListSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List active sessions
 */

export function useListSessions<TData = Awaited<ReturnType<typeof listSessions>>, TError = ErrorResponse>(
 params?: ListSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSessions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListSessionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update authenticated user profile
 */
export const updateMyProfile = (
    profileUpdateBody: ProfileUpdateBody,
 ) => {
      
      
      return mainInstance<ProfileUpdateResponse>(
      {url: `/api/v1/auth/profile`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: profileUpdateBody
    },
      );
    }
  


export const getUpdateMyProfileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,{data: ProfileUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,{data: ProfileUpdateBody}, TContext> => {

const mutationKey = ['updateMyProfile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateMyProfile>>, {data: ProfileUpdateBody}> = (props) => {
          const {data} = props ?? {};

          return  updateMyProfile(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateMyProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateMyProfile>>>
    export type UpdateMyProfileMutationBody = ProfileUpdateBody
    export type UpdateMyProfileMutationError = ErrorResponse

    /**
 * @summary Update authenticated user profile
 */
export const useUpdateMyProfile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,{data: ProfileUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateMyProfile>>,
        TError,
        {data: ProfileUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateMyProfileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get authenticated user profile
 */
export const getProfile = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ProfileResponse>(
      {url: `/api/v1/auth/profile`, method: 'GET', signal
    },
      );
    }
  



export const getGetProfileQueryKey = () => {
    return [
    `/api/v1/auth/profile`
    ] as const;
    }

    
export const getGetProfileQueryOptions = <TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetProfileQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getProfile>>> = ({ signal }) => getProfile(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetProfileQueryResult = NonNullable<Awaited<ReturnType<typeof getProfile>>>
export type GetProfileQueryError = ErrorResponse


export function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProfile>>,
          TError,
          Awaited<ReturnType<typeof getProfile>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProfile>>,
          TError,
          Awaited<ReturnType<typeof getProfile>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get authenticated user profile
 */

export function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetProfileQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Requires password or a sensitive-action OTP; sends a code to the new email address.
 * @summary Request an email change
 */
export const requestEmailChange = (
    emailChangeRequestBody: EmailChangeRequestBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EmailChangeRequestResponse>(
      {url: `/api/v1/auth/profile/email-change/request`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: emailChangeRequestBody, signal
    },
      );
    }
  


export const getRequestEmailChangeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestEmailChange>>, TError,{data: EmailChangeRequestBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof requestEmailChange>>, TError,{data: EmailChangeRequestBody}, TContext> => {

const mutationKey = ['requestEmailChange'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof requestEmailChange>>, {data: EmailChangeRequestBody}> = (props) => {
          const {data} = props ?? {};

          return  requestEmailChange(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RequestEmailChangeMutationResult = NonNullable<Awaited<ReturnType<typeof requestEmailChange>>>
    export type RequestEmailChangeMutationBody = EmailChangeRequestBody
    export type RequestEmailChangeMutationError = ErrorResponse

    /**
 * @summary Request an email change
 */
export const useRequestEmailChange = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestEmailChange>>, TError,{data: EmailChangeRequestBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof requestEmailChange>>,
        TError,
        {data: EmailChangeRequestBody},
        TContext
      > => {

      const mutationOptions = getRequestEmailChangeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Confirm a new email address
 */
export const confirmEmailChange = (
    emailChangeConfirmBody: EmailChangeConfirmBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EmailChangeConfirmResponse>(
      {url: `/api/v1/auth/profile/email-change/confirm`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: emailChangeConfirmBody, signal
    },
      );
    }
  


export const getConfirmEmailChangeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmEmailChange>>, TError,{data: EmailChangeConfirmBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof confirmEmailChange>>, TError,{data: EmailChangeConfirmBody}, TContext> => {

const mutationKey = ['confirmEmailChange'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmEmailChange>>, {data: EmailChangeConfirmBody}> = (props) => {
          const {data} = props ?? {};

          return  confirmEmailChange(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ConfirmEmailChangeMutationResult = NonNullable<Awaited<ReturnType<typeof confirmEmailChange>>>
    export type ConfirmEmailChangeMutationBody = EmailChangeConfirmBody
    export type ConfirmEmailChangeMutationError = ErrorResponse

    /**
 * @summary Confirm a new email address
 */
export const useConfirmEmailChange = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmEmailChange>>, TError,{data: EmailChangeConfirmBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmEmailChange>>,
        TError,
        {data: EmailChangeConfirmBody},
        TContext
      > => {

      const mutationOptions = getConfirmEmailChangeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Revoke a specific active session belonging to the authenticated user
 * @summary Revoke a specific session
 */
export const revokeSession = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RevokeSessionResponse>(
      {url: `/api/v1/auth/sessions/${id}/revoke`, method: 'POST', signal
    },
      );
    }
  


export const getRevokeSessionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof revokeSession>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof revokeSession>>, TError,{id: string}, TContext> => {

const mutationKey = ['revokeSession'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof revokeSession>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  revokeSession(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RevokeSessionMutationResult = NonNullable<Awaited<ReturnType<typeof revokeSession>>>
    
    export type RevokeSessionMutationError = ErrorResponse

    /**
 * @summary Revoke a specific session
 */
export const useRevokeSession = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof revokeSession>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof revokeSession>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getRevokeSessionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Logout user and invalidate current session
 * @summary Logout user
 */
export const logout = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<Logout200>(
      {url: `/api/v1/auth/logout`, method: 'POST', signal
    },
      );
    }
  


export const getLogoutMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext> => {

const mutationKey = ['logout'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof logout>>, void> = () => {
          

          return  logout()
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type LogoutMutationResult = NonNullable<Awaited<ReturnType<typeof logout>>>
    
    export type LogoutMutationError = ErrorResponse

    /**
 * @summary Logout user
 */
export const useLogout = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof logout>>,
        TError,
        void,
        TContext
      > => {

      const mutationOptions = getLogoutMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Revoke all active sessions for the authenticated user. Requires password confirmation (confirm_password) or OTP (confirm_otp).
 * @summary Logout all devices
 */
export const logoutAll = (
    logoutAllBody: LogoutAllBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<LogoutAll200>(
      {url: `/api/v1/auth/logout-all`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: logoutAllBody, signal
    },
      );
    }
  


export const getLogoutAllMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logoutAll>>, TError,{data: LogoutAllBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof logoutAll>>, TError,{data: LogoutAllBody}, TContext> => {

const mutationKey = ['logoutAll'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof logoutAll>>, {data: LogoutAllBody}> = (props) => {
          const {data} = props ?? {};

          return  logoutAll(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type LogoutAllMutationResult = NonNullable<Awaited<ReturnType<typeof logoutAll>>>
    export type LogoutAllMutationBody = LogoutAllBody
    export type LogoutAllMutationError = ErrorResponse

    /**
 * @summary Logout all devices
 */
export const useLogoutAll = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logoutAll>>, TError,{data: LogoutAllBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof logoutAll>>,
        TError,
        {data: LogoutAllBody},
        TContext
      > => {

      const mutationOptions = getLogoutAllMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Refresh access token
 */
export const refreshToken = (
    refreshTokenBody?: RefreshTokenBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RefreshTokenResponse>(
      {url: `/api/v1/auth/refresh`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: refreshTokenBody, signal
    },
      );
    }
  


export const getRefreshTokenMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof refreshToken>>, TError,{data: RefreshTokenBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof refreshToken>>, TError,{data: RefreshTokenBody}, TContext> => {

const mutationKey = ['refreshToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof refreshToken>>, {data: RefreshTokenBody}> = (props) => {
          const {data} = props ?? {};

          return  refreshToken(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RefreshTokenMutationResult = NonNullable<Awaited<ReturnType<typeof refreshToken>>>
    export type RefreshTokenMutationBody = RefreshTokenBody
    export type RefreshTokenMutationError = ErrorResponse

    /**
 * @summary Refresh access token
 */
export const useRefreshToken = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof refreshToken>>, TError,{data: RefreshTokenBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof refreshToken>>,
        TError,
        {data: RefreshTokenBody},
        TContext
      > => {

      const mutationOptions = getRefreshTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Issues the readable double-submit token used by cookie-authenticated web refresh requests.
 * @summary Bootstrap the browser CSRF token
 */
export const getCsrfToken = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<CsrfTokenResponse>(
      {url: `/api/v1/auth/csrf`, method: 'GET', signal
    },
      );
    }
  



export const getGetCsrfTokenQueryKey = () => {
    return [
    `/api/v1/auth/csrf`
    ] as const;
    }

    
export const getGetCsrfTokenQueryOptions = <TData = Awaited<ReturnType<typeof getCsrfToken>>, TError = unknown>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCsrfTokenQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCsrfToken>>> = ({ signal }) => getCsrfToken(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetCsrfTokenQueryResult = NonNullable<Awaited<ReturnType<typeof getCsrfToken>>>
export type GetCsrfTokenQueryError = unknown


export function useGetCsrfToken<TData = Awaited<ReturnType<typeof getCsrfToken>>, TError = unknown>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCsrfToken>>,
          TError,
          Awaited<ReturnType<typeof getCsrfToken>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetCsrfToken<TData = Awaited<ReturnType<typeof getCsrfToken>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCsrfToken>>,
          TError,
          Awaited<ReturnType<typeof getCsrfToken>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetCsrfToken<TData = Awaited<ReturnType<typeof getCsrfToken>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Bootstrap the browser CSRF token
 */

export function useGetCsrfToken<TData = Awaited<ReturnType<typeof getCsrfToken>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCsrfToken>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetCsrfTokenQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Generates a 6-digit OTP, stores it in Redis (TTL 5 min), and sends it to the authenticated user's email.
 * @summary Request a sensitive-action confirmation OTP
 */
export const sendConfirmOtp = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SendConfirmOtpResponse>(
      {url: `/api/v1/auth/send-confirm-otp`, method: 'POST', signal
    },
      );
    }
  


export const getSendConfirmOtpMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendConfirmOtp>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof sendConfirmOtp>>, TError,void, TContext> => {

const mutationKey = ['sendConfirmOtp'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof sendConfirmOtp>>, void> = () => {
          

          return  sendConfirmOtp()
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SendConfirmOtpMutationResult = NonNullable<Awaited<ReturnType<typeof sendConfirmOtp>>>
    
    export type SendConfirmOtpMutationError = ErrorResponse

    /**
 * @summary Request a sensitive-action confirmation OTP
 */
export const useSendConfirmOtp = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendConfirmOtp>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof sendConfirmOtp>>,
        TError,
        void,
        TContext
      > => {

      const mutationOptions = getSendConfirmOtpMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Send 6-digit OTP code to user email (valid for 10 minutes)
 * @summary Request password reset OTP
 */
export const forgotPasswordSendOtp = (
    forgotPasswordSendOtpBody: ForgotPasswordSendOtpBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetRequestResponse>(
      {url: `/api/v1/auth/forgot-password/send-otp`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: forgotPasswordSendOtpBody, signal
    },
      );
    }
  


export const getForgotPasswordSendOtpMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordSendOtp>>, TError,{data: ForgotPasswordSendOtpBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordSendOtp>>, TError,{data: ForgotPasswordSendOtpBody}, TContext> => {

const mutationKey = ['forgotPasswordSendOtp'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forgotPasswordSendOtp>>, {data: ForgotPasswordSendOtpBody}> = (props) => {
          const {data} = props ?? {};

          return  forgotPasswordSendOtp(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForgotPasswordSendOtpMutationResult = NonNullable<Awaited<ReturnType<typeof forgotPasswordSendOtp>>>
    export type ForgotPasswordSendOtpMutationBody = ForgotPasswordSendOtpBody
    export type ForgotPasswordSendOtpMutationError = ErrorResponse

    /**
 * @summary Request password reset OTP
 */
export const useForgotPasswordSendOtp = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordSendOtp>>, TError,{data: ForgotPasswordSendOtpBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forgotPasswordSendOtp>>,
        TError,
        {data: ForgotPasswordSendOtpBody},
        TContext
      > => {

      const mutationOptions = getForgotPasswordSendOtpMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Sends a purpose-bound account deletion OTP to the supplied email. Always returns a generic response to prevent account enumeration.
 * @summary Request an account deletion OTP
 */
export const deleteAccountSendOtp = (
    deleteAccountOtpRequest: DeleteAccountOtpRequest,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetRequestResponse>(
      {url: `/api/v1/auth/delete-account/send-otp`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: deleteAccountOtpRequest, signal
    },
      );
    }
  


export const getDeleteAccountSendOtpMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAccountSendOtp>>, TError,{data: DeleteAccountOtpRequest}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteAccountSendOtp>>, TError,{data: DeleteAccountOtpRequest}, TContext> => {

const mutationKey = ['deleteAccountSendOtp'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAccountSendOtp>>, {data: DeleteAccountOtpRequest}> = (props) => {
          const {data} = props ?? {};

          return  deleteAccountSendOtp(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteAccountSendOtpMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAccountSendOtp>>>
    export type DeleteAccountSendOtpMutationBody = DeleteAccountOtpRequest
    export type DeleteAccountSendOtpMutationError = ErrorResponse

    /**
 * @summary Request an account deletion OTP
 */
export const useDeleteAccountSendOtp = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAccountSendOtp>>, TError,{data: DeleteAccountOtpRequest}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAccountSendOtp>>,
        TError,
        {data: DeleteAccountOtpRequest},
        TContext
      > => {

      const mutationOptions = getDeleteAccountSendOtpMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes the account identified by a valid DELETE_ACCOUNT OTP. No authenticated session is required.
 * @summary Permanently delete an account by email OTP
 */
export const deleteAccountByOtp = (
    deleteAccountByOtp: DeleteAccountByOtp,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DeleteAccountByOtp200>(
      {url: `/api/v1/auth/delete-account`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: deleteAccountByOtp, signal
    },
      );
    }
  


export const getDeleteAccountByOtpMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAccountByOtp>>, TError,{data: DeleteAccountByOtp}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteAccountByOtp>>, TError,{data: DeleteAccountByOtp}, TContext> => {

const mutationKey = ['deleteAccountByOtp'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAccountByOtp>>, {data: DeleteAccountByOtp}> = (props) => {
          const {data} = props ?? {};

          return  deleteAccountByOtp(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteAccountByOtpMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAccountByOtp>>>
    export type DeleteAccountByOtpMutationBody = DeleteAccountByOtp
    export type DeleteAccountByOtpMutationError = ErrorResponse

    /**
 * @summary Permanently delete an account by email OTP
 */
export const useDeleteAccountByOtp = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAccountByOtp>>, TError,{data: DeleteAccountByOtp}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAccountByOtp>>,
        TError,
        {data: DeleteAccountByOtp},
        TContext
      > => {

      const mutationOptions = getDeleteAccountByOtpMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Reset user password after OTP verification
 * @summary Reset password
 */
export const forgotPasswordConfirmReset = (
    passwordResetBody: PasswordResetBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetSubmitResponse>(
      {url: `/api/v1/auth/forgot-password/confirm-reset`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: passwordResetBody, signal
    },
      );
    }
  


export const getForgotPasswordConfirmResetMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordConfirmReset>>, TError,{data: PasswordResetBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordConfirmReset>>, TError,{data: PasswordResetBody}, TContext> => {

const mutationKey = ['forgotPasswordConfirmReset'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forgotPasswordConfirmReset>>, {data: PasswordResetBody}> = (props) => {
          const {data} = props ?? {};

          return  forgotPasswordConfirmReset(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForgotPasswordConfirmResetMutationResult = NonNullable<Awaited<ReturnType<typeof forgotPasswordConfirmReset>>>
    export type ForgotPasswordConfirmResetMutationBody = PasswordResetBody
    export type ForgotPasswordConfirmResetMutationError = ErrorResponse

    /**
 * @summary Reset password
 */
export const useForgotPasswordConfirmReset = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forgotPasswordConfirmReset>>, TError,{data: PasswordResetBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forgotPasswordConfirmReset>>,
        TError,
        {data: PasswordResetBody},
        TContext
      > => {

      const mutationOptions = getForgotPasswordConfirmResetMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Change authenticated user password. Requires old password verification.
 * @summary Change user password
 */
export const changePassword = (
    changePasswordBody: ChangePasswordBody,
 ) => {
      
      
      return mainInstance<ChangePasswordResponse>(
      {url: `/api/v1/auth/change-password`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: changePasswordBody
    },
      );
    }
  


export const getChangePasswordMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,{data: ChangePasswordBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,{data: ChangePasswordBody}, TContext> => {

const mutationKey = ['changePassword'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof changePassword>>, {data: ChangePasswordBody}> = (props) => {
          const {data} = props ?? {};

          return  changePassword(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ChangePasswordMutationResult = NonNullable<Awaited<ReturnType<typeof changePassword>>>
    export type ChangePasswordMutationBody = ChangePasswordBody
    export type ChangePasswordMutationError = ErrorResponse

    /**
 * @summary Change user password
 */
export const useChangePassword = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,{data: ChangePasswordBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof changePassword>>,
        TError,
        {data: ChangePasswordBody},
        TContext
      > => {

      const mutationOptions = getChangePasswordMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    