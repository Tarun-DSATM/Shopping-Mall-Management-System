package com.mall.backend.controller;

import com.mall.backend.entity.Mall;
import com.mall.backend.service.MallService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/malls")
@RequiredArgsConstructor
public class MallController {

    private final MallService mallService;

    @GetMapping
    public List<Mall> getAllMalls() {
        return mallService.getAllMalls();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Mall> getMallById(@PathVariable Long id) {
        return mallService.getMallById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Mall createMall(@RequestBody Mall mall) {
        return mallService.saveMall(mall);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Mall> updateMall(@PathVariable Long id, @RequestBody Mall mallDetails) {
        return mallService.getMallById(id).map(mall -> {
            mall.setName(mallDetails.getName());
            mall.setLocation(mallDetails.getLocation());
            mall.setDescription(mallDetails.getDescription());
            return ResponseEntity.ok(mallService.saveMall(mall));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMall(@PathVariable Long id) {
        mallService.deleteMall(id);
        return ResponseEntity.ok().build();
    }
}
