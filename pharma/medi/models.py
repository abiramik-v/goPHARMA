from django.db import models

# Create your models here.
class Medicine(models.Model):
    name=models.CharField(max_length=50)
    Available=models.CharField(max_length=30)
    Amount=models.FloatField()
   