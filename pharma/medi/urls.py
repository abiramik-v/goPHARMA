from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),   #this url shows home page
    path('medi/',views.medi, name='medi'),      #this url shows medicine page to search for medicines
    path('medi/<int:id>/', views.medicine_details, name='medicine_details'),  #this url shows the details of the medicine,

    path('location/', views.medicine_location, name='medicine_location'),  #this url shows the location of pharmacy that has medicine with the given id
    
]