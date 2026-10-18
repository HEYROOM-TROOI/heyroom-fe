const baseConfig = {
  backendDomain: process.env.NEXT_PUBLIC_API_URL,
  frontendDomain: process.env.NEXT_PUBLIC_FE,
  imgEndpointDomain: process.env.NEXT_PUBLIC_API_URL,
  addressKitDomain:
    process.env.NEXT_PUBLIC_ADDRESS_KIT_URL ?? "https://production.cas.so/address-kit",
};

export default baseConfig;
