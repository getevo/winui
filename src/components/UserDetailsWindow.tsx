"use client";

import React from "react";
import UserDetailsContent from "../app/user-details/UserDetailsContent";

interface UserDetailsWindowProps {
  userId: string;
}

export default function UserDetailsWindow({ userId }: UserDetailsWindowProps) {
  return <UserDetailsContent userId={userId} />;
}