package com.campus.booking.service;

import com.campus.booking.model.Resource;
import com.campus.booking.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;

    public List<Resource> getAllResources() {
        return resourceRepository.findByIsActiveTrue();
    }

    public List<Resource> getAllResourcesAdmin() {
        return resourceRepository.findAll();
    }

    public Resource createResource(Resource resource) {
        return resourceRepository.save(resource);
    }

    public Resource getResourceById(Long id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
    }

    public Resource updateResource(Long id, Resource resourceDetails) {
        Resource resource = getResourceById(id);
        resource.setName(resourceDetails.getName());
        resource.setType(resourceDetails.getType());
        resource.setCapacity(resourceDetails.getCapacity());
        resource.setStartTime(resourceDetails.getStartTime());
        resource.setEndTime(resourceDetails.getEndTime());
        resource.setSlotDuration(resourceDetails.getSlotDuration());
        resource.setActive(resourceDetails.isActive());
        return resourceRepository.save(resource);
    }

    public void deleteResource(Long id) {
        Resource resource = getResourceById(id);
        resource.setActive(false); // Soft delete
        resourceRepository.save(resource);
        // resourceRepository.deleteById(id);
    }
}
