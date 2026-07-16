import { useMutation } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";

import type { RegisterInput } from "../schemas";


export function useRegister() {
    return useMutation({
        mutationFn: ({
            input,
            otp,
        }: {
            input: RegisterInput;
            otp: string;
        }) => authService.register(input, otp),
    });
}
