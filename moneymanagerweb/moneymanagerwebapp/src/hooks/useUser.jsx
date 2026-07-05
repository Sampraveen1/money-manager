import React, { useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../util/apiEndpoints";
import axiosConfig from "../util/axiosConfig";

export const useUser = () => {
    const { user, setUser, clearUser } = useContext(AppContext);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");


        if (!token) {
            clearUser();
            navigate("/login");
            return;
        }

        if (user) return;

        let isMounted = true;

        const fetchUserInfo = async () => {
            try {
                const response = await axiosConfig.get(API_ENDPOINTS.GET_USER_INFO);

                if (isMounted) {
                    setUser(response.data);
                }

            } catch (error) {
                console.error("Error fetching user info:", error);

                if (isMounted) {
                    const stillHasToken = localStorage.getItem("token");

                    if (!stillHasToken) {
                        clearUser();
                        navigate("/login");
                    }
                }
            }
        };

        fetchUserInfo();

        return () => {
            isMounted = false;
        };
    }, [user, setUser, clearUser, navigate]);
};
