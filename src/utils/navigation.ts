// Builds a path for a page of the role the user is currently in, for example "/director" + "help"
export const getRolePath = (pathname: string, page: string) =>
  `/${pathname.split("/")[1]}/${page}`;
