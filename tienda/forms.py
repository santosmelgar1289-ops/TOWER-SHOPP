from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from django.contrib.auth.password_validation import (
    MinimumLengthValidator,
    CommonPasswordValidator,
    NumericPasswordValidator,
    UserAttributeSimilarityValidator,
)

class RegistroForm(UserCreationForm):

    error_messages = {
        "password_mismatch": "Las contraseñas no coinciden."
    }

    class Meta:
        model = User
        fields = ["username", "password1", "password2"]

        error_messages = {
            "username": {
                "unique": "Este nombre de usuario ya está registrado. Elige otro."
            }
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        self.fields["username"].label = "Nombre de usuario"
        self.fields["username"].help_text = ""

        self.fields["password1"].label = "Contraseña"
        self.fields["password1"].help_text = ""

        self.fields["password2"].label = "Confirmar contraseña"
        self.fields["password2"].help_text = ""

        self.fields["username"].widget.attrs.update({
            "placeholder": "Crea tu nombre de usuario"
        })

        self.fields["password1"].widget.attrs.update({
            "placeholder": "Crea una contraseña"
        })

        self.fields["password2"].widget.attrs.update({
            "placeholder": "Repite tu contraseña"
        })