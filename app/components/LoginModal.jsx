import React, { useState } from 'react';
import styles from './LoginModal.module.css';
import { useRouter } from 'next/navigation';

const LoginModal = ({ isOpen, onClose }) => {
    const router = useRouter();

    if (!isOpen) return null;

    const handleUserLogin = () => {
        router.push('/User/Login');
        onClose();
    };

    const handleStaffLogin = () => {
        router.push('/staff');
        onClose();
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <h2>Select Login Type</h2>
                <p>Please choose how you want to login</p>
                <div className={styles.optionsContainer}>
                    <div className={styles.option} onClick={handleUserLogin}>
                        <img src="/user-icon.png" alt="User Icon" />
                        <h3>User</h3>
                        <p>For Application</p>
                        <button className={styles.button}>User Login</button>
                    </div>
                    <div className={styles.option} onClick={handleStaffLogin}>
                        <img src="/staff-icon.png" alt="Staff Icon" />
                        <h3>Staff</h3>
                        <p>Manage rooms and system operations</p>
                        <button className={styles.button}>Staff Login</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginModal;