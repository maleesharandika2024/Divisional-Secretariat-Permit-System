"use client";

import React from 'react';
import styles from './LoginTypeSelection.module.css';
import { useRouter } from 'next/navigation';

const LoginTypeSelection = () => {
    const router = useRouter();

    const handleUserLogin = () => {
        router.push('/User/Login');
    };

    const handleStaffLogin = () => {
        router.push('/staff');
    };

    return (
        <div className={styles.container}>
            <h1>Select Login Type</h1>
            <p className={styles.subtitle}>Please choose how you want to login</p>

            <div className={styles.cardContainer}>
                {/* User Card */}
                <div className={styles.card} onClick={handleUserLogin}>
                    <img src="/user.png" className={styles.icon} alt="User Icon" />
                    <h2>User</h2>
                    <p>For Application</p>
                    <button className={styles.loginBtn}>User Login</button>
                </div>

                {/* Staff Card */}
                <div className={styles.card} onClick={handleStaffLogin}>
                    <img src="/staff.png" className={styles.icon} alt="Staff Icon" />
                    <h2>Staff</h2>
                    <p>Manage rooms and system operations</p>
                    <button className={styles.loginBtn}>Staff Login</button>
                </div>
            </div>
        </div>
    );
};

export default LoginTypeSelection;