from django.urls import path
from . import views

urlpatterns = [
    
    path('', views.medicine_location, name='medicine_location'),  #this url shows the location of pharmacy that has medicine with the given id
    path('search/', views.medicine_search, name='medicine_search')
    
]