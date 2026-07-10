export const USER_ROLE = {
    contributor : "contributor",
    maintainer : "maintainer"
} as const;  // runtime object

//export type ROLES = "contributor" | "maintainer"; // compile time object
export type ROLES = (typeof USER_ROLE)[keyof typeof USER_ROLE];
