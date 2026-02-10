"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface UserContextType {
    user: User | null;
    userUid: string | null;
    idToken: string | null;
    setUser: (user: User | null) => void;
    setIdToken: (token: string | null) => void;
}

const UserContext = createContext<UserContextType>({
    user: null,
    userUid: null,
    idToken: null,
    setUser: () => { },
    setIdToken: () => { },
});

export const useUser = () => useContext(UserContext);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userUid, setUserUid] = useState<string | null>(null);
    const [idToken, setIdToken] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                const token = await currentUser.getIdToken();
                setIdToken(token);
                setUserUid(currentUser.uid);
            } else {
                setUserUid(null);
                setIdToken(null);
            }
        });
        return () => unsubscribe();
    }, []);

    return (
        <UserContext.Provider value={{ user, userUid, idToken, setUser, setIdToken }}>
            {children}
        </UserContext.Provider>
    );
}
