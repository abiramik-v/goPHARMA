from django.shortcuts import render
from django.http import HttpResponse

# Create your views here.
def home(request):
    return HttpResponse("Welcome to the Medicine App!")

def medi(request):
    return HttpResponse("This is the Medicine page.")

def medicine_details(request, id):
    return HttpResponse(f"Details for medicine with ID: {id}")
    
def medicine_location(request):
    return HttpResponse(f"Location of pharmacy that has medicine with ID")